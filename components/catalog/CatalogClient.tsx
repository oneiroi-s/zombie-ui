"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { PixelPromptButton } from "@/components/ui/pixel-prompt-button";
import { HeatDistortion } from "@/components/ui/heat-distortion";
import {
  DEFAULT_GROWTH_POSTER_CONFIG,
  GrowthPoster,
  buildGrowthPosterUsageSnippet,
} from "@/components/ui/growth-poster";
import {
  DEFAULT_PAPER_BURN_CONFIG,
  PaperBurn,
  buildPaperBurnUsageSnippet,
} from "@/components/ui/paper-burn";
import {
  DEFAULT_SILK_DESIGNS_CONFIG,
  SilkDesignsCard,
  buildSilkDesignsUsageSnippet,
} from "@/components/ui/silk-designs-card";
import { copyTextToClipboard } from "@/lib/figma-export";

const GITHUB_REPO_URL = "https://github.com/vaishnav0931/screenshot-plugin-figma";

const HEAT_SNIPPET = `<HeatDistortion
  text="SHIMMER"
  strength={0.045}
  speed={1.2}
  chromaticAberration={0.012}
/>`;

const PIXEL_SNIPPET = `<PixelPromptButton
  label="Generate prompt"
  size="md"
/>`;

const PAPER_BURN_SNIPPET = buildPaperBurnUsageSnippet(
  DEFAULT_PAPER_BURN_CONFIG
);

export function CatalogClient() {
  const router = useRouter();
  const [theme, setTheme] = React.useState<"dark" | "light">("dark");
  const [copiedId, setCopiedId] = React.useState<string | null>(null);
  const [statusMsg, setStatusMsg] = React.useState<string | null>(null);
  const [searchQuery, setSearchQuery] = React.useState("");
  const [categoryFilter, setCategoryFilter] = React.useState<
    "all" | "shader" | "button"
  >("all");

  const toastTimer = React.useRef<number | null>(null);

  // Load Playfair Display for the editorial hero headline & hydrate saved theme
  React.useEffect(() => {
    if (typeof document === "undefined") return;
    const id = "zui-editorial-fonts";
    if (!document.getElementById(id)) {
      const link = document.createElement("link");
      link.id = id;
      link.rel = "stylesheet";
      link.href =
        "https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,500;1,400;1,500&display=swap";
      document.head.appendChild(link);
    }

    try {
      const saved = window.localStorage.getItem("zui-theme");
      if (saved === "light" || saved === "dark") {
        setTheme(saved);
      } else if (
        window.matchMedia &&
        window.matchMedia("(prefers-color-scheme: light)").matches
      ) {
        setTheme("light");
      }
    } catch {
      // Ignore storage access errors
    }
  }, []);

  const toggleTheme = React.useCallback(() => {
    setTheme((prev) => {
      const next = prev === "dark" ? "light" : "dark";
      try {
        window.localStorage.setItem("zui-theme", next);
      } catch {
        // Ignore storage access errors
      }
      return next;
    });
  }, []);

  const flashStatus = React.useCallback((msg: string, id?: string) => {
    setStatusMsg(msg);
    if (id) setCopiedId(id);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => {
      setStatusMsg(null);
      setCopiedId(null);
    }, 2200);
  }, []);

  React.useEffect(() => {
    return () => {
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
    };
  }, []);

  const handleOpenPlayground = React.useCallback(
    (href: string) => {
      router.push(href);
    },
    [router]
  );

  const handleCopySnippet = async (
    snippet: string,
    id: string,
    label: string
  ) => {
    const ok = await copyTextToClipboard(snippet);
    flashStatus(ok ? `Copied ${label} JSX` : "Clipboard unavailable", id);
  };

  const matchesFilter = (
    title: string,
    description: string,
    category: "shader" | "button"
  ) => {
    if (categoryFilter !== "all" && categoryFilter !== category) return false;
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      title.toLowerCase().includes(q) || description.toLowerCase().includes(q)
    );
  };

  const showSilkCard = matchesFilter(
    "Silk Designs Card",
    "300x300 square Designs card with a domain-warped fbm 3D silk WebGL fragment shader, curved SVG cream tab, and 3D pointer tilt.",
    "shader"
  );
  const showGrowthPoster = matchesFilter(
    "Growth Poster",
    "Editorial gradient-band poster with Playfair Display + Inter typography, film grain, theme presets, and high-res PNG export.",
    "shader"
  );
  const showPaperBurn = matchesFilter(
    "Paper Burn",
    "Press-and-hold button that burns away with WebGL embers, random drifting ashes, and a built-in Restore action.",
    "button"
  );
  const showPixelPrompt = matchesFilter(
    "Pixel Prompt Button",
    "Animated SVG pixel mosaic pill with cursor-reactive gradients and Figma vector export.",
    "button"
  );
  const showHeatDistortion = matchesFilter(
    "Heat Distortion",
    "Real-time WebGL shimmer shader for typography or uploaded images with PNG export for Figma.",
    "shader"
  );

  const visibleCount = [
    showSilkCard,
    showGrowthPoster,
    showPaperBurn,
    showPixelPrompt,
    showHeatDistortion,
  ].filter(Boolean).length;

  return (
    <div className="zui-home" data-theme={theme}>
      <style>{`
        .zui-home {
          --zui-bg: #09090d;
          --zui-surface: #111118;
          --zui-surface-2: #16161f;
          --zui-stage-bg: #0b0b10;
          --zui-stage-dot: rgba(255, 255, 255, 0.07);
          --zui-border: #21212d;
          --zui-border-strong: #323244;
          --zui-text: #f4f4f6;
          --zui-muted: #9696a6;
          --zui-subtle: #7c7c8e;
          --zui-accent: #facc15;
          --zui-accent-ink: #141413;
          --zui-btn-bg: #14141c;
          --zui-btn-text: #f4f4f6;
          --zui-pill-bg: #12121a;

          min-height: 100vh;
          background-color: var(--zui-bg);
          color: var(--zui-text);
          display: flex;
          flex-direction: column;
          font-family: "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
          transition: background-color 180ms ease, color 180ms ease;
        }

        .zui-home[data-theme="light"] {
          --zui-bg: #ffffff;
          --zui-surface: #f7f6f2;
          --zui-surface-2: #efede6;
          --zui-stage-bg: #f3f2ed;
          --zui-stage-dot: rgba(20, 20, 19, 0.08);
          --zui-border: #e4e1d8;
          --zui-border-strong: #c9c5b8;
          --zui-text: #141413;
          --zui-muted: #5b5951;
          --zui-subtle: #7c796e;
          --zui-accent: #facc15;
          --zui-accent-ink: #141413;
          --zui-btn-bg: #ffffff;
          --zui-btn-text: #141413;
          --zui-pill-bg: #f4f3ee;
        }

        /* Top Navigation */
        .zui-nav {
          width: 100%;
          max-width: 1180px;
          margin: 0 auto;
          padding: 18px 24px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
        }

        .zui-brand {
          display: inline-flex;
          align-items: center;
          gap: 9px;
          text-decoration: none;
          color: var(--zui-text);
          font-size: 14.5px;
          font-weight: 600;
          letter-spacing: -0.015em;
        }

        .zui-brand-mark {
          width: 28px;
          height: 28px;
          border-radius: 7px;
          object-fit: cover;
          display: block;
          background-color: #000000;
          border: 1px solid var(--zui-border);
        }

        .zui-nav-right {
          display: flex;
          align-items: center;
          gap: 18px;
        }

        .zui-nav-links {
          display: flex;
          align-items: center;
          gap: 20px;
        }

        .zui-nav-link {
          font-size: 13px;
          font-weight: 500;
          color: var(--zui-muted);
          text-decoration: none;
          transition: color 140ms ease;
        }

        .zui-nav-link:hover {
          color: var(--zui-text);
        }

        .zui-theme-btn {
          width: 34px;
          height: 34px;
          border-radius: 9999px;
          background-color: var(--zui-btn-bg);
          border: 1px solid var(--zui-border);
          color: var(--zui-text);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: border-color 140ms ease, background-color 140ms ease;
        }

        .zui-theme-btn:hover {
          border-color: var(--zui-border-strong);
        }

        .zui-github-btn {
          height: 34px;
          padding: 0 12px;
          border-radius: 9999px;
          background-color: var(--zui-btn-bg);
          border: 1px solid var(--zui-border);
          color: var(--zui-text);
          font-size: 12.5px;
          font-weight: 500;
          text-decoration: none;
          display: inline-flex;
          align-items: center;
          gap: 7px;
          transition: border-color 180ms cubic-bezier(0.22, 1, 0.36, 1),
            background-color 180ms cubic-bezier(0.22, 1, 0.36, 1),
            transform 180ms cubic-bezier(0.22, 1, 0.36, 1);
        }

        .zui-github-btn:hover {
          border-color: var(--zui-border-strong);
          background-color: var(--zui-pill-bg);
          transform: translateY(-1px);
        }

        .zui-nav-cta {
          height: 34px;
          padding: 0 15px;
          border-radius: 9999px;
          background-color: var(--zui-accent);
          border: 1px solid #eab308;
          color: var(--zui-accent-ink);
          font-size: 12.5px;
          font-weight: 600;
          text-decoration: none;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          transition: transform 140ms ease;
        }

        .zui-nav-cta:hover {
          transform: translateY(-1px);
        }

        @media (max-width: 680px) {
          .zui-nav-links {
            display: none;
          }
        }

        /* Clean Centered Editorial Hero */
        .zui-hero {
          width: 100%;
          max-width: 780px;
          margin: 0 auto;
          padding: 92px 24px 76px;
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          gap: 22px;
        }

        .zui-hero-pill {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 6px 14px;
          border-radius: 9999px;
          background-color: var(--zui-pill-bg);
          border: 1px solid var(--zui-border);
          font-size: 12px;
          font-weight: 500;
          color: var(--zui-muted);
        }

        .zui-hero-h1 {
          margin: 0;
          font-family: "Playfair Display", Georgia, serif;
          font-weight: 400;
          font-size: clamp(38px, 5.8vw, 64px);
          line-height: 1.09;
          letter-spacing: -0.02em;
          color: var(--zui-text);
        }

        .zui-highlight {
          position: relative;
          display: inline-block;
          font-style: italic;
          color: #141413;
          padding: 0 10px;
          z-index: 1;
        }

        .zui-highlight::before {
          content: "";
          position: absolute;
          left: -2px;
          right: -2px;
          top: 12%;
          bottom: 8%;
          background-color: #facc15;
          transform: skewX(-6deg) rotate(-0.6deg);
          z-index: -1;
          border-radius: 5px;
        }

        .zui-hero-sub {
          margin: 0;
          max-width: 540px;
          font-size: 16px;
          line-height: 1.6;
          color: var(--zui-muted);
        }

        .zui-hero-actions {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          justify-content: center;
          gap: 12px;
          margin-top: 6px;
        }

        .zui-btn-primary {
          height: 40px;
          padding: 0 20px;
          border-radius: 9999px;
          background-color: var(--zui-accent);
          border: 1px solid #eab308;
          color: var(--zui-accent-ink);
          font-size: 13.5px;
          font-weight: 600;
          text-decoration: none;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: transform 140ms ease;
        }

        .zui-btn-primary:hover {
          transform: translateY(-1px);
        }

        .zui-btn-secondary {
          height: 40px;
          padding: 0 20px;
          border-radius: 9999px;
          background-color: var(--zui-btn-bg);
          border: 1px solid var(--zui-border);
          color: var(--zui-btn-text);
          font-size: 13.5px;
          font-weight: 600;
          text-decoration: none;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: border-color 140ms ease;
        }

        .zui-btn-secondary:hover {
          border-color: var(--zui-border-strong);
        }

        /* Main Sections Container */
        .zui-main {
          width: 100%;
          max-width: 1180px;
          margin: 0 auto;
          padding: 16px 24px 88px;
          display: flex;
          flex-direction: column;
          gap: 72px;
        }

        .zui-section-header {
          display: flex;
          flex-wrap: wrap;
          align-items: flex-end;
          justify-content: space-between;
          gap: 16px;
          padding-bottom: 18px;
          border-bottom: 1px solid var(--zui-border);
        }

        .zui-section-title {
          margin: 0;
          font-size: 22px;
          font-weight: 600;
          letter-spacing: -0.02em;
          color: var(--zui-text);
        }

        .zui-section-subtitle {
          margin: 6px 0 0;
          font-size: 13.5px;
          color: var(--zui-muted);
        }

        .zui-filter-controls {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 10px;
        }

        .zui-tabs {
          display: inline-flex;
          padding: 3px;
          border-radius: 8px;
          background-color: var(--zui-surface);
          border: 1px solid var(--zui-border);
          gap: 2px;
        }

        .zui-tab-btn {
          height: 28px;
          padding: 0 11px;
          border-radius: 6px;
          border: none;
          background: transparent;
          color: var(--zui-muted);
          font-size: 12px;
          font-weight: 500;
          cursor: pointer;
        }

        .zui-tab-btn[data-active="true"] {
          background-color: var(--zui-surface-2);
          color: var(--zui-text);
        }

        .zui-search-input {
          height: 34px;
          width: 210px;
          padding: 0 12px;
          border-radius: 8px;
          background-color: var(--zui-surface);
          border: 1px solid var(--zui-border);
          color: var(--zui-text);
          font-size: 12.5px;
          outline: none;
        }

        .zui-search-input:focus {
          border-color: var(--zui-border-strong);
        }

        /* Component Cards */
        .zui-card {
          display: flex;
          flex-direction: column;
          border-radius: 14px;
          border: 1px solid var(--zui-border);
          background-color: var(--zui-surface);
          overflow: hidden;
          cursor: pointer;
          transition: border-color 260ms cubic-bezier(0.22, 1, 0.36, 1),
            transform 260ms cubic-bezier(0.22, 1, 0.36, 1),
            box-shadow 260ms cubic-bezier(0.22, 1, 0.36, 1);
        }

        .zui-card:hover {
          border-color: var(--zui-border-strong);
          transform: translateY(-3px);
          box-shadow: 0 14px 32px rgba(0, 0, 0, 0.14);
        }

        .zui-stage-preview {
          background-color: var(--zui-stage-bg);
          background-image: radial-gradient(var(--zui-stage-dot) 1px, transparent 1px);
          background-size: 20px 20px;
          min-height: 320px;
          padding: 28px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .zui-card-body {
          flex: 1;
          background-color: var(--zui-surface);
          border-top: 1px solid var(--zui-border);
          padding: 18px 20px;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          gap: 16px;
        }

        .zui-card-top {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 12px;
        }

        .zui-card-title {
          font-size: 16px;
          font-weight: 600;
          letter-spacing: -0.01em;
          color: var(--zui-text);
          text-decoration: none;
        }

        .zui-card-tag {
          font-size: 11px;
          font-weight: 500;
          padding: 2px 8px;
          border-radius: 6px;
          background-color: var(--zui-surface-2);
          border: 1px solid var(--zui-border);
          color: var(--zui-muted);
          white-space: nowrap;
        }

        .zui-card-desc {
          margin: 6px 0 0;
          font-size: 13.5px;
          line-height: 1.55;
          color: var(--zui-muted);
          max-width: 56ch;
        }

        .zui-card-actions {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 8px;
        }

        .zui-btn-card-primary {
          height: 33px;
          padding: 0 14px;
          border-radius: 8px;
          background-color: var(--zui-accent);
          border: 1px solid #eab308;
          color: var(--zui-accent-ink);
          font-size: 12.5px;
          font-weight: 600;
          text-decoration: none;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
        }

        .zui-btn-card-secondary {
          height: 33px;
          padding: 0 14px;
          border-radius: 8px;
          background-color: var(--zui-btn-bg);
          border: 1px solid var(--zui-border);
          color: var(--zui-btn-text);
          font-size: 12.5px;
          font-weight: 600;
          text-decoration: none;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
        }

        .zui-features-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 18px;
        }

        @media (max-width: 820px) {
          .zui-features-grid {
            grid-template-columns: 1fr;
          }
        }

        .zui-feature-card {
          padding: 22px;
          border-radius: 12px;
          background-color: var(--zui-surface);
          border: 1px solid var(--zui-border);
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .zui-feature-title {
          margin: 0;
          font-size: 15px;
          font-weight: 600;
          color: var(--zui-text);
        }

        .zui-feature-desc {
          margin: 0;
          font-size: 13.5px;
          line-height: 1.55;
          color: var(--zui-muted);
        }

        .zui-docs-box {
          padding: 24px;
          border-radius: 14px;
          background-color: var(--zui-surface);
          border: 1px solid var(--zui-border);
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
        }

        .zui-footer {
          border-top: 1px solid var(--zui-border);
          padding: 28px 24px;
        }

        .zui-footer-inner {
          max-width: 1180px;
          margin: 0 auto;
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
          font-size: 13px;
          color: var(--zui-subtle);
        }

        .zui-footer-links {
          display: flex;
          flex-wrap: wrap;
          gap: 18px;
        }

        .zui-footer-link {
          color: var(--zui-muted);
          text-decoration: none;
        }

        .zui-footer-link:hover {
          color: var(--zui-text);
        }
      `}</style>

      {/* TOP NAVIGATION */}
      <header className="zui-nav">
        <Link href="/" className="zui-brand">
          <img
            src="/logo.jpg"
            alt="Zombie UI logo"
            width={28}
            height={28}
            className="zui-brand-mark"
          />
          <span>Zombie UI</span>
        </Link>

        <div className="zui-nav-right">
          <nav className="zui-nav-links" aria-label="Primary">
            <Link href="/playground/silk-designs-card" className="zui-nav-link">
              Components
            </Link>
            <a href="#features" className="zui-nav-link">
              Features
            </a>
            <Link href="/introduction" className="zui-nav-link">
              About
            </Link>
            <Link href="/docs/react" className="zui-nav-link">
              Docs
            </Link>
          </nav>

          {statusMsg && (
            <span
              role="status"
              style={{
                fontSize: 12,
                color: "#141413",
                backgroundColor: "#facc15",
                border: "1px solid #eab308",
                borderRadius: 999,
                padding: "4px 10px",
                fontWeight: 600,
              }}
            >
              {statusMsg}
            </span>
          )}

          <a
            href={GITHUB_REPO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="zui-github-btn"
            aria-label="View Zombie UI on GitHub"
            data-track="github_click"
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path
                fillRule="evenodd"
                clipRule="evenodd"
                d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
              />
            </svg>
            <span>GitHub</span>
          </a>

          <button
            type="button"
            className="zui-theme-btn"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
            title={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
            data-track="theme_toggle"
          >
            {theme === "dark" ? (
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
                <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="2" />
                <path
                  d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32l1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32l1.41-1.41"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
            ) : (
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
                <path
                  d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            )}
          </button>

          <Link
            href="/playground/silk-designs-card"
            className="zui-nav-cta"
            data-track="cta_get_started"
          >
            Get started
          </Link>
        </div>
      </header>

      {/* CLEAN CENTERED EDITORIAL HERO */}
      <section className="zui-hero" aria-label="Zombie UI introduction"> 
        <h1 className="zui-hero-h1">
          Build{" "}
          <span className="zui-highlight">interactive UI</span> for React &amp; Figma Make
        </h1>

        <p className="zui-hero-sub">
          Design engineer tools and frontend developer components for Figma to
          React, HTML to Figma Make, and modern design systems—zero dependencies
          with live WebGL shaders and 1-click export.
        </p>

        <div className="zui-hero-actions">
          <a
            href="#components"
            className="zui-btn-primary"
            data-track="hero_browse_components"
          >
            Browse components
          </a>
          <Link
            href="/playground/silk-designs-card"
            className="zui-btn-secondary"
            data-track="hero_open_playground"
          >
            Open playground
          </Link>
        </div>
      </section>

      {/* INTERACTIVE COMPONENT CATALOG & DOCS */}
      <main className="zui-main">
        <section id="components" aria-label="Interactive components">
          <div className="zui-section-header">
            <div>
              <h2 className="zui-section-title">Components</h2>
              <p className="zui-section-subtitle">
                Every preview below is live. Click any card to open its
                playground and export for React or Figma Make.
              </p>
            </div>

            <div className="zui-filter-controls">
              <div className="zui-tabs" role="tablist" aria-label="Filter by type">
                {(
                  [
                    { id: "all", label: "All (5)" },
                    { id: "shader", label: "Shaders & Canvas" },
                    { id: "button", label: "Interactive Buttons" },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={categoryFilter === tab.id}
                    className="zui-tab-btn"
                    data-active={categoryFilter === tab.id}
                    onClick={() => setCategoryFilter(tab.id)}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <input
                type="search"
                className="zui-search-input"
                placeholder="Filter components..."
                aria-label="Filter components"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          {visibleCount === 0 ? (
            <div
              style={{
                marginTop: 24,
                padding: "40px 24px",
                borderRadius: 12,
                backgroundColor: "var(--zui-surface)",
                border: "1px solid var(--zui-border)",
                textAlign: "center",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 12,
              }}
            >
              <p style={{ margin: 0, fontSize: 14.5, color: "var(--zui-text)" }}>
                No components match &ldquo;{searchQuery}&rdquo; in this
                category.
              </p>
              <button
                type="button"
                className="zui-btn-card-secondary"
                onClick={() => {
                  setSearchQuery("");
                  setCategoryFilter("all");
                }}
              >
                Show all components
              </button>
            </div>
          ) : (
            <div className="catalog-grid" style={{ marginTop: 24 }}>
              {/* 1. SILK DESIGNS CARD */}
              {showSilkCard && (
                <article
                  className="zui-card"
                  onClick={() =>
                    handleOpenPlayground("/playground/silk-designs-card")
                  }
                >
                  <div className="zui-stage-preview">
                    <SilkDesignsCard showControls={false} cardOnly />
                  </div>

                  <div className="zui-card-body">
                    <div>
                      <div className="zui-card-top">
                        <Link
                          href="/playground/silk-designs-card"
                          className="zui-card-title"
                        >
                          Silk Designs Card
                        </Link>
                        <span className="zui-card-tag">
                          WebGL Fragment + SVG
                        </span>
                      </div>
                      <p className="zui-card-desc">
                        300×300 square card with domain-warped fBm 3D silk folds,
                        pointer-tracked specular &amp; rim lighting, curved SVG
                        cream tab, and 3D perspective tilt.
                      </p>
                    </div>

                    <div className="zui-card-actions">
                      <Link
                        href="/playground/silk-designs-card"
                        className="zui-btn-card-primary"
                      >
                        Open playground
                      </Link>
                      <button
                        type="button"
                        className="zui-btn-card-secondary"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleCopySnippet(
                            buildSilkDesignsUsageSnippet(
                              DEFAULT_SILK_DESIGNS_CONFIG
                            ),
                            "card-silk",
                            "Silk Designs Card"
                          );
                        }}
                      >
                        {copiedId === "card-silk" ? "Copied JSX!" : "Copy JSX"}
                      </button>
                    </div>
                  </div>
                </article>
              )}

              {/* 2. GROWTH POSTER */}
              {showGrowthPoster && (
                <article
                  className="zui-card"
                  onClick={() =>
                    handleOpenPlayground("/playground/growth-poster")
                  }
                >
                  <div className="zui-stage-preview">
                    <GrowthPoster maxWidth={230} />
                  </div>

                  <div className="zui-card-body">
                    <div>
                      <div className="zui-card-top">
                        <Link
                          href="/playground/growth-poster"
                          className="zui-card-title"
                        >
                          Growth Poster
                        </Link>
                        <span className="zui-card-tag">
                          2D Canvas + Editorial Type
                        </span>
                      </div>
                      <p className="zui-card-desc">
                        Customizable &ldquo;Change is inevitable — Growth is
                        optional.&rdquo; diagonal gradient-band poster with
                        softness, film grain, theme modes, and PNG export.
                      </p>
                    </div>

                    <div className="zui-card-actions">
                      <Link
                        href="/playground/growth-poster"
                        className="zui-btn-card-primary"
                      >
                        Open playground
                      </Link>
                      <button
                        type="button"
                        className="zui-btn-card-secondary"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleCopySnippet(
                            buildGrowthPosterUsageSnippet(
                              DEFAULT_GROWTH_POSTER_CONFIG
                            ),
                            "card-poster",
                            "Growth Poster"
                          );
                        }}
                      >
                        {copiedId === "card-poster"
                          ? "Copied JSX!"
                          : "Copy JSX"}
                      </button>
                    </div>
                  </div>
                </article>
              )}

              {/* 3. PAPER BURN BUTTON */}
              {showPaperBurn && (
                <article
                  className="zui-card"
                  onClick={() => handleOpenPlayground("/playground/paper-burn")}
                >
                  <div className="zui-stage-preview">
                    <PaperBurn size="md" />
                  </div>

                  <div className="zui-card-body">
                    <div>
                      <div className="zui-card-top">
                        <Link
                          href="/playground/paper-burn"
                          className="zui-card-title"
                        >
                          Paper Burn Button
                        </Link>
                        <span className="zui-card-tag">
                          WebGL Combustion + Ashes
                        </span>
                      </div>
                      <p className="zui-card-desc">
                        Press-and-hold button that ignites from your pointer
                        with glowing embers, charred carbon edges, random flying
                        ashes, and a built-in Restore action.
                      </p>
                    </div>

                    <div className="zui-card-actions">
                      <Link
                        href="/playground/paper-burn"
                        className="zui-btn-card-primary"
                      >
                        Open playground
                      </Link>
                      <button
                        type="button"
                        className="zui-btn-card-secondary"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleCopySnippet(
                            PAPER_BURN_SNIPPET,
                            "card-burn",
                            "Paper Burn"
                          );
                        }}
                      >
                        {copiedId === "card-burn" ? "Copied JSX!" : "Copy JSX"}
                      </button>
                    </div>
                  </div>
                </article>
              )}

              {/* 4. PIXEL PROMPT BUTTON */}
              {showPixelPrompt && (
                <article
                  className="zui-card"
                  onClick={() =>
                    handleOpenPlayground("/playground/pixel-prompt-button")
                  }
                >
                  <div className="zui-stage-preview">
                    <PixelPromptButton size="md" />
                  </div>

                  <div className="zui-card-body">
                    <div>
                      <div className="zui-card-top">
                        <Link
                          href="/playground/pixel-prompt-button"
                          className="zui-card-title"
                        >
                          Pixel Prompt Button
                        </Link>
                        <span className="zui-card-tag">
                          Interactive SVG Mosaic
                        </span>
                      </div>
                      <p className="zui-card-desc">
                        Animated SVG pixel mosaic pill with cursor-reactive
                        color ripples, customizable grid density, and one-click
                        Figma vector SVG copy.
                      </p>
                    </div>

                    <div className="zui-card-actions">
                      <Link
                        href="/playground/pixel-prompt-button"
                        className="zui-btn-card-primary"
                      >
                        Open playground
                      </Link>
                      <button
                        type="button"
                        className="zui-btn-card-secondary"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleCopySnippet(
                            PIXEL_SNIPPET,
                            "card-pixel",
                            "Pixel Prompt Button"
                          );
                        }}
                      >
                        {copiedId === "card-pixel"
                          ? "Copied JSX!"
                          : "Copy JSX"}
                      </button>
                    </div>
                  </div>
                </article>
              )}

              {/* 5. HEAT DISTORTION */}
              {showHeatDistortion && (
                <article
                  className="zui-card"
                  onClick={() =>
                    handleOpenPlayground("/playground/heat-distortion")
                  }
                >
                  <div className="zui-stage-preview">
                    <div
                      style={{
                        width: 224,
                        height: 224,
                        borderRadius: 10,
                        overflow: "hidden",
                        border: "1px solid var(--zui-border)",
                      }}
                    >
                      <HeatDistortion resolution={512} />
                    </div>
                  </div>

                  <div className="zui-card-body">
                    <div>
                      <div className="zui-card-top">
                        <Link
                          href="/playground/heat-distortion"
                          className="zui-card-title"
                        >
                          Heat Distortion Studio
                        </Link>
                        <span className="zui-card-tag">
                          WebGL Refraction Shader
                        </span>
                      </div>
                      <p className="zui-card-desc">
                        Real-time WebGL thermal shimmer and chromatic aberration
                        shader for custom typography or uploaded images with PNG
                        export for Figma.
                      </p>
                    </div>

                    <div className="zui-card-actions">
                      <Link
                        href="/playground/heat-distortion"
                        className="zui-btn-card-primary"
                      >
                        Open playground
                      </Link>
                      <button
                        type="button"
                        className="zui-btn-card-secondary"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleCopySnippet(
                            HEAT_SNIPPET,
                            "card-heat",
                            "Heat Distortion"
                          );
                        }}
                      >
                        {copiedId === "card-heat" ? "Copied JSX!" : "Copy JSX"}
                      </button>
                    </div>
                  </div>
                </article>
              )}
            </div>
          )}
        </section>

        {/* FEATURES SECTION */}
        <section id="features" aria-label="Features">
          <div className="zui-features-grid">
            <div className="zui-feature-card">
              <h3 className="zui-feature-title">Zero package lock-in</h3>
              <p className="zui-feature-desc">
                Every component is a single self-contained TSX file powered by
                native WebGL1, 2D Canvas, or SVG. Copy it once and customize
                every line.
              </p>
            </div>
            <div className="zui-feature-card">
              <h3 className="zui-feature-title">Live studio props</h3>
              <p className="zui-feature-desc">
                Dial in shader relief, grain, ember colors, and motion speed in
                the playground, then copy the generated JSX props directly.
              </p>
            </div>
            <div className="zui-feature-card">
              <h3 className="zui-feature-title">Figma-ready exports</h3>
              <p className="zui-feature-desc">
                Export editable SVG vectors or high-resolution PNG snapshots
                straight to your clipboard and paste them onto your Figma
                canvas.
              </p>
            </div>
          </div>
        </section>

        {/* DOCS / QUICK START & GEO FAQ SECTION */}
        <section id="docs" aria-label="Quick start and FAQ">
          <div className="zui-docs-box">
            <div style={{ maxWidth: 620 }}>
              <h2 className="zui-section-title" style={{ fontSize: 19 }}>
                Built for Figma to React &amp; design engineer workflows
              </h2>
              <p className="zui-section-subtitle" style={{ marginTop: 6 }}>
                Open any component playground to inspect its full TSX source,
                tune live WebGL or SVG props, and export UI components for Figma
                design systems or Figma Make.
              </p>
            </div>
            <Link
              href="/docs"
              className="zui-btn-card-primary"
              style={{ height: 38, padding: "0 18px" }}
            >
              Open documentation
            </Link>
          </div>

          <div
            className="zui-features-grid"
            style={{ marginTop: 18 }}
            aria-label="Frequently asked questions"
          >
            <div className="zui-feature-card">
              <h3 className="zui-feature-title">
                React &amp; HTML to Figma Make
              </h3>
              <p className="zui-feature-desc">
                Drop self-contained TSX into React and Next.js apps, or export
                compact HTML Markdown files directly for Figma Make.
              </p>
            </div>
            <div className="zui-feature-card">
              <h3 className="zui-feature-title">UI components for Figma</h3>
              <p className="zui-feature-desc">
                Paste editable SVG vector layers and crisp high-res PNG snapshots
                directly into your Figma design system canvas.
              </p>
            </div>
            <div className="zui-feature-card">
              <h3 className="zui-feature-title">Design engineer tools</h3>
              <p className="zui-feature-desc">
                Customize real-time WebGL shaders, FBM noise, grain, and 3D tilt
                physics interactively before shipping to production.
              </p>
            </div>
          </div>
        </section>
      </main>

      <footer className="zui-footer">
        <div className="zui-footer-inner">
          <span>Zombie UI — MIT License</span>
          <div className="zui-footer-links">
            <Link href="/introduction" className="zui-footer-link">
              Introduction
            </Link>
            <Link href="/docs/react" className="zui-footer-link">
              React Docs
            </Link>
            <Link href="/docs/figma-make" className="zui-footer-link">
              Figma Make Docs
            </Link>
            <Link
              href="/playground/silk-designs-card"
              className="zui-footer-link"
            >
              Silk Designs Card
            </Link>
            <Link href="/playground/growth-poster" className="zui-footer-link">
              Growth Poster
            </Link>
            <Link href="/playground/paper-burn" className="zui-footer-link">
              Paper Burn
            </Link>
            <Link
              href="/playground/pixel-prompt-button"
              className="zui-footer-link"
            >
              Pixel Prompt Button
            </Link>
            <Link
              href="/playground/heat-distortion"
              className="zui-footer-link"
            >
              Heat Distortion
            </Link>
            <a href="/sitemap.xml" className="zui-footer-link">
              Sitemap
            </a>
            <a href="/llms.txt" className="zui-footer-link">
              llms.txt
            </a>
            <a
              href={GITHUB_REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="zui-footer-link"
            >
              GitHub
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
