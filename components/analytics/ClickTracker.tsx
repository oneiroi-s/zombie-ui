"use client";

import * as React from "react";
import { trackEvent } from "@/lib/analytics";

export function ClickTracker() {
  React.useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      const el = target?.closest<HTMLElement>("[data-track], button");
      if (!el) return;

      const eventName = el.dataset.track || "button_click";
      const label = (
        el.getAttribute("aria-label") ||
        el.innerText ||
        ""
      )
        .trim()
        .replace(/\s+/g, " ")
        .slice(0, 80);

      trackEvent(eventName, {
        component: el.dataset.trackComponent,
        label: label || undefined,
        path: window.location.pathname,
      });
    };

    document.addEventListener("click", onClick, { capture: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, []);

  return null;
}
