export type TrackProps = Record<string, string | number | boolean | undefined>;

declare global {
  interface Window {
    dataLayer?: Array<Record<string, unknown> | unknown[]>;
    gtag?: (...args: unknown[]) => void;
  }
}

export function trackEvent(event: string, props?: TrackProps) {
  if (typeof window === "undefined") return;

  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({
    event,
    ...props,
  });

  if (typeof window.gtag === "function") {
    window.gtag("event", event, props ?? {});
  }

  try {
    const body = JSON.stringify({
      event,
      path: typeof props?.path === "string" ? props.path : window.location.pathname,
      label: typeof props?.label === "string" ? props.label : undefined,
      component: typeof props?.component === "string" ? props.component : undefined,
    });

    if (typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function") {
      const blob = new Blob([body], { type: "application/json" });
      navigator.sendBeacon("/api/analytics", blob);
    } else {
      void fetch("/api/analytics", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body,
        keepalive: true,
      });
    }
  } catch {
    // Ignore beacon/network errors
  }
}
