"use client";

import * as React from "react";
import Link from "next/link";

export type StudioRouteHref =
  | "/"
  | "/test"
  | "/playground/card-reveal"
  | "/playground/silk-designs-card"
  | "/playground/growth-poster"
  | "/playground/pixel-prompt-button"
  | "/playground/heat-distortion"
  | "/playground/paper-burn";

const NAV_ITEMS: ReadonlyArray<{ href: StudioRouteHref; label: string }> = [
  { href: "/", label: "Components" },
  { href: "/playground/card-reveal", label: "Card Reveal" },
  { href: "/playground/silk-designs-card", label: "Silk Designs Card" },
  { href: "/playground/growth-poster", label: "Growth Poster" },
  { href: "/playground/pixel-prompt-button", label: "Pixel Prompt Button" },
  { href: "/playground/heat-distortion", label: "Heat Distortion" },
  { href: "/playground/paper-burn", label: "Paper Burn" }
];

export function StudioHeaderButton({
  children,
  onClick,
  active = false,
  muted = false,
  title
}: {
  children: React.ReactNode;
  onClick: () => void;
  active?: boolean;
  muted?: boolean;
  title?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={title}
      style={{
        height: 30,
        padding: "0 11px",
        borderRadius: 7,
        backgroundColor: active ? "#facc15" : "#18181c",
        borderWidth: 1,
        borderStyle: "solid",
        borderColor: active ? "#facc15" : "#2e2e36",
        color: active ? "#141413" : muted ? "#a1a1aa" : "#e4e4e7",
        fontSize: 12,
        fontWeight: 500,
        cursor: "pointer",
        whiteSpace: "nowrap"
      }}
    >
      {children}
    </button>
  );
}

export function StudioHeader({
  activeHref,
  statusMsg,
  actions
}: {
  activeHref: StudioRouteHref;
  statusMsg?: string | null;
  actions?: React.ReactNode;
}) {
  return (
    <header
      style={{
        minHeight: 54,
        padding: "8px 18px",
        borderBottomWidth: 1,
        borderBottomStyle: "solid",
        borderBottomColor: "#24242b",
        backgroundColor: "#0d0d11",
        display: "flex",
        flexWrap: "wrap",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 12,
        position: "sticky",
        top: 0,
        zIndex: 30
      }}
    >
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 14 }}>
        <Link
          href="/"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 9,
            textDecoration: "none",
            color: "#f4f4f5"
          }}
        >
          <img
            src="/logo.jpg"
            alt="Zombie UI logo"
            width={34}
            height={34}
            style={{
              width: 34,
              height: 34,
              borderRadius: 8,
              objectFit: "cover",
              display: "block",
              backgroundColor: "#ffffff",
              imageRendering: "pixelated",
              borderWidth: 1,
              borderStyle: "solid",
              borderColor: "#262634"
            }}
          />
          <span style={{ fontSize: 13.5, fontWeight: 600, letterSpacing: "-0.01em" }}>
            Zombie UI
          </span>
        </Link>

        <nav
          aria-label="Component navigation"
          style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 4 }}
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeHref === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                style={{
                  height: 28,
                  padding: "0 10px",
                  borderRadius: 6,
                  backgroundColor: isActive ? "#24242a" : "transparent",
                  borderWidth: 1,
                  borderStyle: "solid",
                  borderColor: isActive ? "#34343f" : "transparent",
                  color: isActive ? "#ffffff" : "#9a9aa6",
                  fontSize: 12.5,
                  fontWeight: 500,
                  display: "inline-flex",
                  alignItems: "center",
                  textDecoration: "none",
                  whiteSpace: "nowrap"
                }}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>

      {(statusMsg || actions) && (
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8 }}>
          {statusMsg && (
            <span
              role="status"
              style={{
                fontSize: 12,
                color: "#fde047",
                backgroundColor: "rgba(250, 204, 21, 0.14)",
                borderWidth: 1,
                borderStyle: "solid",
                borderColor: "rgba(250, 204, 21, 0.35)",
                borderRadius: 6,
                padding: "4px 9px"
              }}
            >
              {statusMsg}
            </span>
          )}
          {actions}
        </div>
      )}
    </header>
  );
}
