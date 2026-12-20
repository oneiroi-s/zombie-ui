"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Mail } from "lucide-react";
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
import {
  DEFAULT_CARD_REVEAL_CONFIG,
  CardReveal,
  buildCardRevealUsageSnippet,
} from "@/components/ui/card-reveal";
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

type HeroBarDef = {
  w: number;
  o: number;
  accent?: boolean;
  slant?: "left" | "right";
  hideSm?: boolean;
};

const HERO_TOP_BARS_A: HeroBarDef[] = [
  { w: 3, o: 0.9 },
  { w: 2, o: 0.85 },
  { w: 3, o: 0.9 },
  { w: 2, o: 0.85 },
  { w: 3, o: 0.9 },
  { w: 1, o: 0.35 },
  { w: 3, o: 0.9 },
  { w: 1, o: 0.28, slant: "left" },
  { w: 1, o: 0.25 },
  { w: 1, o: 0.25 },
  { w: 1, o: 0.35 },
  { w: 2, o: 0.82 },
  { w: 2, o: 0.82 },
  { w: 2, o: 0.82 },
  { w: 4, o: 0.92, accent: true },
  { w: 3, o: 0.9 },
  { w: 3, o: 0.9 },
  { w: 3, o: 0.9 },
  { w: 3, o: 0.9 },
  { w: 3, o: 0.9 },
  { w: 1, o: 0.35 },
  { w: 3, o: 0.9 },
  { w: 3, o: 0.9 },
  { w: 3, o: 0.9 },
  { w: 3, o: 0.9, hideSm: true },
  { w: 3, o: 0.9, hideSm: true },
  { w: 1, o: 0.3, hideSm: true },
  { w: 3, o: 0.9, hideSm: true },
  { w: 2, o: 0.85, hideSm: true },
  { w: 3, o: 0.9, hideSm: true },
  { w: 2, o: 0.82, hideSm: true },
  { w: 1, o: 0.35, hideSm: true },
  { w: 3, o: 0.9, hideSm: true },
];

const HERO_TOP_BARS_B: HeroBarDef[] = [
  { w: 2, o: 0.85 },
  { w: 2, o: 0.85 },
  { w: 2, o: 0.85 },
  { w: 1, o: 0.32 },
  { w: 1, o: 0.32 },
  { w: 3, o: 0.9 },
  { w: 1, o: 0.32 },
  { w: 2, o: 0.85 },
  { w: 2, o: 0.85 },
  { w: 2, o: 0.85 },
  { w: 2, o: 0.85 },
  { w: 2, o: 0.85, hideSm: true },
  { w: 2, o: 0.85, hideSm: true },
  { w: 1, o: 0.32, hideSm: true },
  { w: 2, o: 0.85, hideSm: true },
  { w: 3, o: 0.9, hideSm: true },
];

const HERO_BOT_BARS: HeroBarDef[] = [
  { w: 1, o: 0.35 },
  { w: 1, o: 0.35 },
  { w: 1, o: 0.35 },
  { w: 1, o: 0.35 },
  { w: 2, o: 0.85 },
  { w: 2, o: 0.85 },
  { w: 2, o: 0.85 },
  { w: 2, o: 0.85 },
  { w: 2, o: 0.85 },
  { w: 2, o: 0.85 },
  { w: 4, o: 0.92, accent: true },
  { w: 3, o: 0.9 },
  { w: 3, o: 0.9 },
  { w: 3, o: 0.9 },
  { w: 2, o: 0.85 },
  { w: 2, o: 0.85 },
  { w: 1, o: 0.35 },
  { w: 2, o: 0.85 },
  { w: 1, o: 0.35 },
  { w: 2, o: 0.85 },
  { w: 3, o: 0.9 },
  { w: 3, o: 0.9 },
  { w: 3, o: 0.9 },
  { w: 2, o: 0.85 },
  { w: 2, o: 0.85 },
  { w: 3, o: 0.9 },
  { w: 2, o: 0.85 },
  { w: 1, o: 0.35 },
  { w: 2, o: 0.85 },
  { w: 3, o: 0.9 },
  { w: 2, o: 0.85 },
  { w: 2, o: 0.85 },
  { w: 3, o: 0.9 },
  { w: 2, o: 0.85, hideSm: true },
  { w: 2, o: 0.85, hideSm: true },
  { w: 2, o: 0.85, hideSm: true },
  { w: 2, o: 0.85, hideSm: true },
  { w: 2, o: 0.85, hideSm: true },
  { w: 2, o: 0.85, hideSm: true },
  { w: 1, o: 0.35, hideSm: true },
  { w: 1, o: 0.35, hideSm: true },
  { w: 2, o: 0.85, hideSm: true },
  { w: 2, o: 0.85, hideSm: true },
  { w: 2, o: 0.85, hideSm: true },
  { w: 2, o: 0.85, hideSm: true },
  { w: 2, o: 0.85, hideSm: true },
  { w: 3, o: 0.92, slant: "right" },
  { w: 3, o: 0.9, hideSm: true },
  { w: 3, o: 0.9, hideSm: true },
  { w: 2, o: 0.85, hideSm: true },
  { w: 2, o: 0.85, hideSm: true },
  { w: 2, o: 0.85, hideSm: true },
  { w: 2, o: 0.85, hideSm: true },
  { w: 1, o: 0.35, hideSm: true },
  { w: 1, o: 0.35, hideSm: true },
];

function getWindsurfBarStyle(
  bar: HeroBarDef,
  idx: number,
  hoveredIdx: number | null
): React.CSSProperties {
  const baseTilt = bar.slant === "left" ? -16 : bar.slant === "right" ? 16 : 0;
  const baseScale = baseTilt !== 0 ? 1.04 : 1;

  if (hoveredIdx === null) {
    return {
      width: bar.w,
      opacity: bar.o,
      transform: baseTilt !== 0 ? `rotate(${baseTilt}deg) scaleY(${baseScale})` : undefined,
    };
  }

  const dist = idx - hoveredIdx;
  const absDist = Math.abs(dist);
  if (absDist > 8) {
    return {
      width: bar.w,
      opacity: bar.o,
      transform: baseTilt !== 0 ? `rotate(${baseTilt}deg) scaleY(${baseScale})` : undefined,
    };
  }

  const wave = Math.exp(-(dist * dist) / 12);
  const sailTilt = baseTilt + dist * -1.6 * wave;
  const scaleY = baseScale + 0.14 * wave;
  const liftY = -4 * wave;

  return {
    width: bar.w,
    opacity: Math.min(1, bar.o + (1 - bar.o) * wave),
    backgroundColor: !bar.accent && wave > 0.72 ? "var(--zui-accent)" : undefined,
    transform: `translateY(${liftY.toFixed(2)}px) rotate(${sailTilt.toFixed(2)}deg) scaleY(${scaleY.toFixed(3)})`,
  };
}

export function CatalogClient() {
  const router = useRouter();
  const [theme, setTheme] = React.useState<"dark" | "light">("dark");
  const [copiedId, setCopiedId] = React.useState<string | null>(null);
  const [statusMsg, setStatusMsg] = React.useState<string | null>(null);
  const [searchQuery, setSearchQuery] = React.useState("");
  const [hoveredTopBar, setHoveredTopBar] = React.useState<number | null>(null);
  const [hoveredBotBar, setHoveredBotBar] = React.useState<number | null>(null);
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

  const showCardReveal = matchesFilter(
    "Card Reveal",
    "Animated grid stage with drifting Stoic tags, pointer parallax, 4 corner registration marks, and clip-path photo reveal.",
    "shader"
  );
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
    showCardReveal,
    showSilkCard,
    showGrowthPoster,
    showPaperBurn,
    showPixelPrompt,
    showHeatDistortion,
  ].filter(Boolean).length;

  const navLinkCls =
    "text-[13px] font-medium text-[var(--zui-muted)] no-underline transition-colors duration-150 hover:text-[var(--zui-text)]";
  const cardCls =
    "flex flex-col overflow-hidden rounded-[14px] border border-[var(--zui-border)] bg-[var(--zui-surface)] cursor-pointer transition-[border-color,transform,box-shadow] duration-[260ms] ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-[var(--zui-border-strong)] hover:-translate-y-[3px] hover:shadow-[0_14px_32px_rgba(0,0,0,0.14)]";
  const stageCls =
    "zui-stage-preview min-h-[320px] p-7 flex items-center justify-center";
  const cardBodyCls =
    "flex-1 bg-[var(--zui-surface)] border-t border-[var(--zui-border)] px-5 py-[18px] flex flex-col justify-between gap-4";
  const cardTopCls = "flex items-start justify-between gap-3";
  const cardTitleCls =
    "text-[16px] font-semibold tracking-[-0.01em] text-[var(--zui-text)] no-underline";
  const cardTagCls =
    "text-[11px] font-medium px-2 py-[2px] rounded-[6px] bg-[var(--zui-surface-2)] border border-[var(--zui-border)] text-[var(--zui-muted)] whitespace-nowrap";
  const cardDescCls =
    "mt-1.5 mb-0 text-[13.5px] leading-[1.55] text-[var(--zui-muted)] max-w-[56ch]";
  const cardPrimaryBtnCls =
    "zui-btn-card-primary h-[33px] px-[14px] rounded-[8px] bg-[var(--zui-accent)] border border-[#eab308] text-[var(--zui-accent-ink)] text-[12.5px] font-semibold no-underline inline-flex items-center justify-center cursor-pointer";
  const cardSecondaryBtnCls =
    "zui-btn-card-secondary h-[33px] px-[14px] rounded-[8px] bg-[var(--zui-btn-bg)] border border-[var(--zui-border)] text-[var(--zui-btn-text)] text-[12.5px] font-semibold no-underline inline-flex items-center justify-center cursor-pointer";
  const featureCardCls =
    "p-[22px] rounded-[12px] bg-[var(--zui-surface)] border border-[var(--zui-border)] flex flex-col gap-2";
  const featureTitleCls = "m-0 text-[15px] font-semibold text-[var(--zui-text)]";
  const featureDescCls = "m-0 text-[13.5px] leading-[1.55] text-[var(--zui-muted)]";
  const footerLinkCls =
    "text-[var(--zui-muted)] no-underline hover:text-[var(--zui-text)]";

  return (
    <div
      className="zui-home min-h-screen bg-[var(--zui-bg)] text-[var(--zui-text)] flex flex-col font-sans transition-[background-color,color] duration-[180ms] ease-in-out"
      data-theme={theme}
    >
      {/* TOP NAVIGATION */}
      <header className="w-full max-w-[1180px] mx-auto px-6 py-[18px] flex items-center justify-between gap-4">
        <Link
          href="/"
          className="inline-flex items-center gap-[9px] no-underline text-[var(--zui-text)] text-[14.5px] font-semibold tracking-[-0.015em]"
        >
          <img
            src="/logo.jpg"
            alt="Zombie UI logo"
            width={38}
            height={38}
            className="w-[38px] h-[38px] rounded-[9px] object-cover block bg-white [image-rendering:pixelated] border border-[var(--zui-border)]"
          />
          <span>Zombie UI</span>
        </Link>

        <div className="flex items-center gap-[18px]">
          <nav className="hidden sm:flex items-center gap-5" aria-label="Primary">
            <Link href="/playground/silk-designs-card" className={navLinkCls}>
              Components
            </Link>
            <a href="#features" className={navLinkCls}>
              Features
            </a>
            <Link href="/docs/react" className={navLinkCls}>
              Docs
            </Link>
          </nav>

          {statusMsg && (
            <span
              role="status"
              className="text-[12px] text-[#141413] bg-[#facc15] border border-[#eab308] rounded-full px-2.5 py-1 font-semibold"
            >
              {statusMsg}
            </span>
          )}

          <button
            type="button"
            onClick={() =>
              window.dispatchEvent(new CustomEvent("zombieui:open-newsletter"))
            }
            data-track="newsletter_header_click"
            data-track-label="Newsletter"
            aria-label="Open newsletter signup"
            className="h-[34px] px-3 rounded-full bg-[var(--zui-btn-bg)] border border-[var(--zui-border)] text-[var(--zui-text)] text-[12.5px] font-medium inline-flex items-center gap-[7px] cursor-pointer transition-[border-color,background-color,transform] duration-[180ms] ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-[var(--zui-border-strong)] hover:bg-[var(--zui-pill-bg)] hover:-translate-y-px"
          >
            <Mail className="w-3.5 h-3.5 text-[#facc15]" aria-hidden="true" />
            <span className="hidden sm:inline">Newsletter</span>
          </button>

          <a
            href={GITHUB_REPO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="h-[34px] px-3 rounded-full bg-[var(--zui-btn-bg)] border border-[var(--zui-border)] text-[var(--zui-text)] text-[12.5px] font-medium no-underline inline-flex items-center gap-[7px] transition-[border-color,background-color,transform] duration-[180ms] ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-[var(--zui-border-strong)] hover:bg-[var(--zui-pill-bg)] hover:-translate-y-px"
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
            className="w-[34px] h-[34px] rounded-full bg-[var(--zui-btn-bg)] border border-[var(--zui-border)] text-[var(--zui-text)] inline-flex items-center justify-center cursor-pointer transition-[border-color,background-color] duration-150 hover:border-[var(--zui-border-strong)]"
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
        </div>
      </header>

      {/* LEFT-ALIGNED EDITORIAL HERO + PURE HTML BARCODE GRAPHIC */}
      <section
        className="w-full pt-[72px] pb-9 flex flex-col items-stretch overflow-hidden"
        aria-label="Zombie UI introduction"
      >
        <div className="w-full max-w-[1180px] mx-auto px-6 pb-12 flex flex-col items-start text-left gap-5">
          <h1 className="m-0 font-heading font-semibold text-[clamp(38px,5.8vw,64px)] leading-[1.09] tracking-[-0.025em] text-[var(--zui-text)]">
            Build{" "}
            Interactive UI 
            <br />
            for React &amp; Figma Make.
          </h1>

          <p className="m-0 max-w-[540px] text-[16px] leading-[1.6] text-[var(--zui-muted)]">
            Design engineer tools and frontend developer components for Figma to
            React
          </p>

          <div className="flex flex-wrap items-center justify-start gap-3 mt-1.5">
            <a
              href="#components"
              className="zui-btn-primary h-10 px-5 rounded-full bg-[var(--zui-accent)] border border-[#eab308] text-[var(--zui-accent-ink)] text-[13.5px] font-semibold no-underline inline-flex items-center justify-center cursor-pointer transition-transform duration-150 hover:-translate-y-px"
              data-track="hero_browse_components"
            >
              Browse components
            </a>
          </div>
        </div>

        {/* Pure HTML architectural vertical bars (full width + windsurf hover wave) */}
        <div
          className="w-full max-w-none border-t border-[var(--zui-border)] pt-2 flex flex-col gap-[3px] select-none"
          aria-hidden="true"
        >
          {/* Top Row */}
          <div
            className="w-full flex items-stretch justify-between h-[84px] md:h-[122px] gap-1"
            onMouseLeave={() => setHoveredTopBar(null)}
          >
            {HERO_TOP_BARS_A.map((bar, idx) =>
              bar.accent ? (
                <Link
                  key={`top-a-${idx}`}
                  href="/playground/paper-burn"
                  className="zui-flip-slot"
                  tabIndex={-1}
                  data-track="hero_bars_paper_burn"
                  onMouseEnter={() => setHoveredTopBar(idx)}
                >
                  <span className="zui-flip-inner">
                    <span className="zui-flip-front" />
                    <span className="zui-flip-back">
                      <span className="font-mono text-[9px] font-bold tracking-[0.06em] uppercase opacity-70 whitespace-nowrap">
                        WebGL Shaders
                      </span>
                      <span className="text-[11px] md:text-[13px] font-bold leading-[1.2] tracking-[-0.015em] whitespace-nowrap">
                        Paper Burn &amp; Heat
                      </span>
                      <span className="hidden md:block text-[10.5px] leading-[1.35] font-medium opacity-85 max-w-[204px]">
                        Hold-to-burn ash &amp; thermal refraction shaders.
                      </span>
                      <span className="inline-flex items-center gap-1 font-mono text-[9.5px] font-bold tracking-[0.03em] uppercase whitespace-nowrap">
                        <span>Try Paper Burn</span>
                        <ArrowRight className="h-3 w-3" aria-hidden="true" />
                      </span>
                    </span>
                  </span>
                </Link>
              ) : (
                <span
                  key={`top-a-${idx}`}
                  onMouseEnter={() => setHoveredTopBar(idx)}
                  className={[
                    "zui-bar",
                    bar.slant === "left" ? "zui-bar-slant-left" : "",
                    bar.hideSm ? "zui-bar-hide-sm" : "",
                  ]
                    .filter(Boolean)
                    .join(" ")}
                  style={getWindsurfBarStyle(bar, idx, hoveredTopBar)}
                />
              )
            )}

            <Link
              href="/playground/silk-designs-card"
              className="zui-flip-slot"
              tabIndex={-1}
              data-track="hero_bars_block"
              onMouseEnter={() => setHoveredTopBar(HERO_TOP_BARS_A.length)}
            >
              <span className="zui-flip-inner">
                <span className="zui-flip-front" />
                <span className="zui-flip-back">
                  <span className="font-mono text-[9px] font-bold tracking-[0.06em] uppercase opacity-70 whitespace-nowrap">
                    Zombie UI · MIT
                  </span>
                  <span className="text-[11px] md:text-[13px] font-bold leading-[1.2] tracking-[-0.015em] whitespace-nowrap">
                    5 Live Shaders &amp; SVG
                  </span>
                  <span className="hidden md:block text-[10.5px] leading-[1.35] font-medium opacity-85 max-w-[204px]">
                    Zero-dependency TSX &amp; standalone HTML .md for Figma Make.
                  </span>
                  <span className="inline-flex items-center gap-1 font-mono text-[9.5px] font-bold tracking-[0.03em] uppercase whitespace-nowrap">
                    <span>Open Playground</span>
                    <ArrowRight className="h-3 w-3" aria-hidden="true" />
                  </span>
                </span>
              </span>
            </Link>

            {HERO_TOP_BARS_B.map((bar, idx) => {
              const globalIdx = HERO_TOP_BARS_A.length + 1 + idx;
              return (
                <span
                  key={`top-b-${idx}`}
                  onMouseEnter={() => setHoveredTopBar(globalIdx)}
                  className={["zui-bar", bar.hideSm ? "zui-bar-hide-sm" : ""]
                    .filter(Boolean)
                    .join(" ")}
                  style={getWindsurfBarStyle(bar, globalIdx, hoveredTopBar)}
                />
              );
            })}
          </div>

          {/* Bottom Row */}
          <div
            className="w-full flex items-stretch justify-between h-[84px] md:h-[122px] gap-1"
            onMouseLeave={() => setHoveredBotBar(null)}
          >
            {HERO_BOT_BARS.map((bar, idx) =>
              bar.accent ? (
                <Link
                  key={`bot-${idx}`}
                  href="/docs/figma-make"
                  className="zui-flip-slot"
                  tabIndex={-1}
                  data-track="hero_bars_figma_block"
                  onMouseEnter={() => setHoveredBotBar(idx)}
                >
                  <span className="zui-flip-inner">
                    <span className="zui-flip-front" />
                    <span className="zui-flip-back">
                      <span className="font-mono text-[9px] font-bold tracking-[0.06em] uppercase opacity-70 whitespace-nowrap">
                        Figma &amp; Make
                      </span>
                      <span className="text-[11px] md:text-[13px] font-bold leading-[1.2] tracking-[-0.015em] whitespace-nowrap">
                        1-Click Export
                      </span>
                      <span className="hidden md:block text-[10.5px] leading-[1.35] font-medium opacity-85 max-w-[204px]">
                        Copy editable SVG layers, PNGs, or HTML .md specs.
                      </span>
                      <span className="inline-flex items-center gap-1 font-mono text-[9.5px] font-bold tracking-[0.03em] uppercase whitespace-nowrap">
                        <span>Read Docs</span>
                        <ArrowRight className="h-3 w-3" aria-hidden="true" />
                      </span>
                    </span>
                  </span>
                </Link>
              ) : (
                <span
                  key={`bot-${idx}`}
                  onMouseEnter={() => setHoveredBotBar(idx)}
                  className={[
                    "zui-bar",
                    bar.slant === "right" ? "zui-bar-slant-right" : "",
                    bar.hideSm ? "zui-bar-hide-sm" : "",
                  ]
                    .filter(Boolean)
                    .join(" ")}
                  style={getWindsurfBarStyle(bar, idx, hoveredBotBar)}
                />
              )
            )}
          </div>
        </div>
      </section>

      {/* INTERACTIVE COMPONENT CATALOG & DOCS (HUD TECH GRID CONTAINER) */}
      <div className="zui-hud-band">
        <div className="w-full max-w-[992px] mx-auto grid grid-cols-1 md:grid-cols-[56px_minmax(0,1fr)_56px] items-stretch">
          <div className="zui-hud-rail hidden md:block" aria-hidden="true" />
          <main className="relative w-full max-w-[880px] mx-auto px-7 pt-12 pb-[88px] flex flex-col gap-[72px]">
        <section id="components" aria-label="Interactive components">
          <div className="flex flex-wrap items-end justify-between gap-4 pb-[18px] border-b border-[var(--zui-border)]">
            <div>
              <h2 className="m-0 text-[22px] font-semibold tracking-[-0.02em] text-[var(--zui-text)]">
                Components
              </h2>
              <p className="mt-1.5 mb-0 text-[13.5px] text-[var(--zui-muted)]">
                Every preview below is live. Click any card to open its
                playground and export for React or Figma Make.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <div
                className="inline-flex p-[3px] rounded-[8px] bg-[var(--zui-surface)] border border-[var(--zui-border)] gap-[2px]"
                role="tablist"
                aria-label="Filter by type"
              >
                {(
                  [
                    { id: "all", label: "All (6)" },
                    { id: "shader", label: "Shaders & Canvas" },
                    { id: "button", label: "Interactive Buttons" },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={categoryFilter === tab.id}
                    className={`h-7 px-[11px] rounded-[6px] border-0 text-[12px] font-medium cursor-pointer ${
                      categoryFilter === tab.id
                        ? "bg-[var(--zui-surface-2)] text-[var(--zui-text)]"
                        : "bg-transparent text-[var(--zui-muted)]"
                    }`}
                    onClick={() => setCategoryFilter(tab.id)}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <input
                type="search"
                className="h-[34px] w-[210px] px-3 rounded-[8px] bg-[var(--zui-surface)] border border-[var(--zui-border)] text-[var(--zui-text)] text-[12.5px] outline-none focus:border-[var(--zui-border-strong)]"
                placeholder="Filter components..."
                aria-label="Filter components"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          {visibleCount === 0 ? (
            <div className="mt-6 px-6 py-10 rounded-[12px] bg-[var(--zui-surface)] border border-[var(--zui-border)] text-center flex flex-col items-center gap-3">
              <p className="m-0 text-[14.5px] text-[var(--zui-text)]">
                No components match &ldquo;{searchQuery}&rdquo; in this
                category.
              </p>
              <button
                type="button"
                className={cardSecondaryBtnCls}
                onClick={() => {
                  setSearchQuery("");
                  setCategoryFilter("all");
                }}
              >
                Show all components
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mt-6">
              {/* 0. CARD REVEAL */}
              {showCardReveal && (
                <article
                  className={cardCls}
                  onClick={() =>
                    handleOpenPlayground("/playground/card-reveal")
                  }
                >
                  <div
                    className={`${stageCls} !p-0`}
                    onClick={(e) => e.stopPropagation()}
                  >
                    <CardReveal compact height={320} />
                  </div>

                  <div className={cardBodyCls}>
                    <div>
                      <div className={cardTopCls}>
                        <Link
                          href="/playground/card-reveal"
                          className={cardTitleCls}
                        >
                          Card Reveal
                        </Link>
                        <span className={cardTagCls}>
                          Grid Parallax + Clip-Path
                        </span>
                      </div>
                      <p className={cardDescCls}>
                        Dark studio grid with drifting Stoic tags, pointer
                        parallax, 4 corner registration marks, and click-to-reveal
                        clip-path photo opening.
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        href="/playground/card-reveal"
                        className={cardPrimaryBtnCls}
                      >
                        Open playground
                      </Link>
                      <button
                        type="button"
                        className={cardSecondaryBtnCls}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleCopySnippet(
                            buildCardRevealUsageSnippet(
                              DEFAULT_CARD_REVEAL_CONFIG
                            ),
                            "card-reveal",
                            "CardReveal"
                          );
                        }}
                      >
                        {copiedId === "card-reveal" ? "Copied" : "Copy JSX"}
                      </button>
                    </div>
                  </div>
                </article>
              )}

              {/* 1. SILK DESIGNS CARD */}
              {showSilkCard && (
                <article
                  className={cardCls}
                  onClick={() =>
                    handleOpenPlayground("/playground/silk-designs-card")
                  }
                >
                  <div className={stageCls}>
                    <SilkDesignsCard showControls={false} cardOnly />
                  </div>

                  <div className={cardBodyCls}>
                    <div>
                      <div className={cardTopCls}>
                        <Link
                          href="/playground/silk-designs-card"
                          className={cardTitleCls}
                        >
                          Silk Designs Card
                        </Link>
                        <span className={cardTagCls}>
                          WebGL Fragment + SVG
                        </span>
                      </div>
                      <p className={cardDescCls}>
                        300×300 square card with domain-warped fBm 3D silk folds,
                        pointer-tracked specular &amp; rim lighting, curved SVG
                        cream tab, and 3D perspective tilt.
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        href="/playground/silk-designs-card"
                        className={cardPrimaryBtnCls}
                      >
                        Open playground
                      </Link>
                      <button
                        type="button"
                        className={cardSecondaryBtnCls}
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
                  className={cardCls}
                  onClick={() =>
                    handleOpenPlayground("/playground/growth-poster")
                  }
                >
                  <div className={stageCls}>
                    <GrowthPoster maxWidth={230} />
                  </div>

                  <div className={cardBodyCls}>
                    <div>
                      <div className={cardTopCls}>
                        <Link
                          href="/playground/growth-poster"
                          className={cardTitleCls}
                        >
                          Growth Poster
                        </Link>
                        <span className={cardTagCls}>
                          2D Canvas + Editorial Type
                        </span>
                      </div>
                      <p className={cardDescCls}>
                        Customizable &ldquo;Change is inevitable — Growth is
                        optional.&rdquo; diagonal gradient-band poster with
                        softness, film grain, theme modes, and PNG export.
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        href="/playground/growth-poster"
                        className={cardPrimaryBtnCls}
                      >
                        Open playground
                      </Link>
                      <button
                        type="button"
                        className={cardSecondaryBtnCls}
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
                  className={cardCls}
                  onClick={() => handleOpenPlayground("/playground/paper-burn")}
                >
                  <div className={stageCls}>
                    <PaperBurn size="md" />
                  </div>

                  <div className={cardBodyCls}>
                    <div>
                      <div className={cardTopCls}>
                        <Link
                          href="/playground/paper-burn"
                          className={cardTitleCls}
                        >
                          Paper Burn Button
                        </Link>
                        <span className={cardTagCls}>
                          WebGL Combustion + Ashes
                        </span>
                      </div>
                      <p className={cardDescCls}>
                        Press-and-hold button that ignites from your pointer
                        with glowing embers, charred carbon edges, random flying
                        ashes, and a built-in Restore action.
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        href="/playground/paper-burn"
                        className={cardPrimaryBtnCls}
                      >
                        Open playground
                      </Link>
                      <button
                        type="button"
                        className={cardSecondaryBtnCls}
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
                  className={cardCls}
                  onClick={() =>
                    handleOpenPlayground("/playground/pixel-prompt-button")
                  }
                >
                  <div className={stageCls}>
                    <PixelPromptButton size="md" />
                  </div>

                  <div className={cardBodyCls}>
                    <div>
                      <div className={cardTopCls}>
                        <Link
                          href="/playground/pixel-prompt-button"
                          className={cardTitleCls}
                        >
                          Pixel Prompt Button
                        </Link>
                        <span className={cardTagCls}>
                          Interactive SVG Mosaic
                        </span>
                      </div>
                      <p className={cardDescCls}>
                        Animated SVG pixel mosaic pill with cursor-reactive
                        color ripples, customizable grid density, and one-click
                        Figma vector SVG copy.
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        href="/playground/pixel-prompt-button"
                        className={cardPrimaryBtnCls}
                      >
                        Open playground
                      </Link>
                      <button
                        type="button"
                        className={cardSecondaryBtnCls}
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
                  className={cardCls}
                  onClick={() =>
                    handleOpenPlayground("/playground/heat-distortion")
                  }
                >
                  <div className={stageCls}>
                    <div className="w-[224px] h-[224px] rounded-[10px] overflow-hidden border border-[var(--zui-border)]">
                      <HeatDistortion resolution={256} />
                    </div>
                  </div>

                  <div className={cardBodyCls}>
                    <div>
                      <div className={cardTopCls}>
                        <Link
                          href="/playground/heat-distortion"
                          className={cardTitleCls}
                        >
                          Heat Distortion Studio
                        </Link>
                        <span className={cardTagCls}>
                          WebGL Refraction Shader
                        </span>
                      </div>
                      <p className={cardDescCls}>
                        Real-time WebGL thermal shimmer and chromatic aberration
                        shader for custom typography or uploaded images with PNG
                        export for Figma.
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        href="/playground/heat-distortion"
                        className={cardPrimaryBtnCls}
                      >
                        Open playground
                      </Link>
                      <button
                        type="button"
                        className={cardSecondaryBtnCls}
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
          <div className="grid grid-cols-1 md:grid-cols-3 gap-[18px]">
            <div className={featureCardCls}>
              <h3 className={featureTitleCls}>Zero package lock-in</h3>
              <p className={featureDescCls}>
                Every component is a single self-contained TSX file powered by
                native WebGL1, 2D Canvas, or SVG. Copy it once and customize
                every line.
              </p>
            </div>
            <div className={featureCardCls}>
              <h3 className={featureTitleCls}>Live studio props</h3>
              <p className={featureDescCls}>
                Dial in shader relief, grain, ember colors, and motion speed in
                the playground, then copy the generated JSX props directly.
              </p>
            </div>
            <div className={featureCardCls}>
              <h3 className={featureTitleCls}>Figma-ready exports</h3>
              <p className={featureDescCls}>
                Export editable SVG vectors or high-resolution PNG snapshots
                straight to your clipboard and paste them onto your Figma
                canvas.
              </p>
            </div>
          </div>
        </section>

        {/* DOCS / QUICK START & GEO FAQ SECTION */}
        <section id="docs" aria-label="Quick start and FAQ">
          <div className="p-6 rounded-[14px] bg-[var(--zui-surface)] border border-[var(--zui-border)] flex flex-wrap items-center justify-between gap-5">
            <div className="max-w-[620px]">
              <h2 className="m-0 text-[19px] font-semibold tracking-[-0.02em] text-[var(--zui-text)]">
                Built for Figma to React &amp; design engineer workflows
              </h2>
              <p className="mt-1.5 mb-0 text-[13.5px] text-[var(--zui-muted)]">
                Open any component playground to inspect its full TSX source,
                tune live WebGL or SVG props, and export UI components for Figma
                design systems or Figma Make.
              </p>
            </div>
            <Link
              href="/docs"
              className={`${cardPrimaryBtnCls} !h-[38px] !px-[18px]`}
            >
              Open documentation
            </Link>
          </div>

          <div
            className="grid grid-cols-1 md:grid-cols-3 gap-[18px] mt-[18px]"
            aria-label="Frequently asked questions"
          >
            <div className={featureCardCls}>
              <h3 className={featureTitleCls}>
                React &amp; HTML to Figma Make
              </h3>
              <p className={featureDescCls}>
                Drop self-contained TSX into React and Next.js apps, or export
                compact HTML Markdown files directly for Figma Make.
              </p>
            </div>
            <div className={featureCardCls}>
              <h3 className={featureTitleCls}>UI components for Figma</h3>
              <p className={featureDescCls}>
                Paste editable SVG vector layers and crisp high-res PNG snapshots
                directly into your Figma design system canvas.
              </p>
            </div>
            <div className={featureCardCls}>
              <h3 className={featureTitleCls}>Design engineer tools</h3>
              <p className={featureDescCls}>
                Customize real-time WebGL shaders, FBM noise, grain, and 3D tilt
                physics interactively before shipping to production.
              </p>
            </div>
          </div>
        </section>
      </main>
          <div className="zui-hud-rail hidden md:block" aria-hidden="true" />
        </div>
      </div>

      <footer className="border-t border-[var(--zui-border)] px-6 py-10">
        <div className="max-w-[1180px] mx-auto flex flex-col gap-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <div className="col-span-2 md:col-span-1 flex flex-col gap-2.5">
              <Link
                href="/"
                className="inline-flex items-center gap-2 no-underline text-[var(--zui-text)] text-[14px] font-semibold tracking-[-0.015em]"
              >
                <img
                  src="/logo.jpg"
                  alt="Zombie UI logo"
                  width={26}
                  height={26}
                  className="w-[26px] h-[26px] rounded-[6px] object-cover block bg-white [image-rendering:pixelated] border border-[var(--zui-border)]"
                />
                <span>Zombie UI</span>
              </Link>
              <p className="m-0 text-[12.5px] leading-[1.55] text-[var(--zui-subtle)] max-w-[240px]">
                Interactive UI for React &amp; Figma Make. Zero-dependency TSX
                and HTML specs.
              </p>
            </div>

            <nav aria-label="Components" className="flex flex-col gap-2 text-[12.5px]">
              <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--zui-text)] mb-0.5">
                Components
              </span>
              {[
                { href: "/playground/card-reveal", label: "Card Reveal" },
                { href: "/playground/silk-designs-card", label: "Silk Designs Card" },
                { href: "/playground/growth-poster", label: "Growth Poster" },
                { href: "/playground/paper-burn", label: "Paper Burn" },
                { href: "/playground/pixel-prompt-button", label: "Pixel Prompt Button" },
                { href: "/playground/heat-distortion", label: "Heat Distortion" },
              ].map((item) => (
                <Link key={item.href} href={item.href} className={footerLinkCls}>
                  {item.label}
                </Link>
              ))}
            </nav>

            <nav aria-label="Documentation" className="flex flex-col gap-2 text-[12.5px]">
              <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--zui-text)] mb-0.5">
                Documentation
              </span>
              <Link href="/introduction" className={footerLinkCls}>
                Introduction
              </Link>
              <Link href="/docs/react" className={footerLinkCls}>
                React Docs
              </Link>
              <Link href="/docs/figma-make" className={footerLinkCls}>
                Figma Make Docs
              </Link>
            </nav>

            <nav aria-label="Resources" className="flex flex-col gap-2 text-[12.5px]">
              <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--zui-text)] mb-0.5">
                Resources
              </span>
              <a
                href={GITHUB_REPO_URL}
                target="_blank"
                rel="noopener noreferrer"
                className={footerLinkCls}
              >
                GitHub
              </a>
              <a href="/sitemap.xml" className={footerLinkCls}>
                Sitemap
              </a>
              <a href="/llms.txt" className={footerLinkCls}>
                llms.txt
              </a>
            </nav>
          </div>

          <div className="pt-5 border-t border-[var(--zui-border)] flex flex-wrap items-center justify-between gap-3 text-[12px] text-[var(--zui-subtle)]">
            <span>Zombie UI &mdash; MIT License</span>
            <a href="#" className={footerLinkCls}>
              Back to top &uarr;
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
