"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
import { trackEvent } from "@/lib/analytics";

export function ClickTracker() {
  const pathname = usePathname();

  React.useEffect(() => {
    if (!pathname) return;
    trackEvent("page_view", { path: pathname });
  }, [pathname]);

  React.useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      const el = target?.closest<HTMLElement>(
        "[data-track], button, [role='button'], a"
      );
      if (!el) return;

      const eventName =
        el.dataset.track ||
        (el.tagName === "A" ? "cta_link_click" : "button_click");

      const label = (
        el.dataset.trackLabel ||
        el.getAttribute("aria-label") ||
        el.getAttribute("title") ||
        el.innerText ||
        ""
      )
        .trim()
        .replace(/\s+/g, " ")
        .slice(0, 80);

      const component =
        el.dataset.trackComponent ||
        el.closest<HTMLElement>("[data-track-component]")?.dataset
          .trackComponent;

      trackEvent(eventName, {
        component,
        label: label || undefined,
        path: window.location.pathname,
      });
    };

    document.addEventListener("click", onClick, { capture: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, []);

  return null;
}
