"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { DocsLeftSidebar } from "@/components/studio/DocsLeftSidebar";

const TOC_ITEMS = [
  { id: "overview", label: "Overview" },
  { id: "workflow", label: "How It Works" },
  { id: "built-for", label: "Built For" },
  { id: "components", label: "Components" },
  { id: "faq", label: "FAQ" },
];

type AudienceId = "founders" | "designers" | "engineers";

const AUDIENCES: Record<
  AudienceId,
  {
    label: string;
    headline: string;
    points: string[];
    ctaLabel: string;
    ctaHref: string;
  }
> = {
  founders: {
    label: "Founders",
    headline: "Ship high-craft landing pages and MVPs without hiring a shader specialist.",
    points: [
      "MIT-licensed — free for commercial products with zero lock-in",
      "Customize colors, typography, and physics live in the browser",
      "Go from playground to production in under two minutes",
    ],
    ctaLabel: "Try Silk Designs Card",
    ctaHref: "/playground/silk-designs-card",
  },
  designers: {
    label: "Designers",
    headline: "Move directly between live WebGL/SVG previews, Figma canvas, and Figma Make.",
    points: [
      "Copy SVG for Figma to paste editable vector frames and text layers",
      "Copy high-res PNG snapshots (including transparent Paper Burn cutouts)",
      "Export compact HTML .md specs tailored for Figma Make prompts",
    ],
    ctaLabel: "Read Figma Make Docs",
    ctaHref: "/docs/figma-make",
  },
  engineers: {
    label: "Engineers",
    headline: "Drop clean, zero-dependency TypeScript files straight into your React codebase.",
    points: [
      "Single-file .tsx components — no extra animation or UI packages",
      "React 18 & 19, Next.js App Router, and strict TypeScript ready",
      "Built-in prefers-reduced-motion support and CSS fallbacks",
    ],
    ctaLabel: "Read React Docs",
    ctaHref: "/docs/react",
  },
};

const COMPONENTS_LIST = [
  {
    name: "Card Reveal",
    engine: "Grid Parallax + Clip-Path",
    exportType: "TSX · HTML .md",
    href: "/playground/card-reveal",
    isNew: true,
  },
  {
    name: "Silk Designs Card",
    engine: "WebGL1 fBm + SVG",
    exportType: "TSX · SVG · HTML .md",
    href: "/playground/silk-designs-card",
    isNew: true,
  },
  {
    name: "Growth Poster",
    engine: "2D Canvas + Type",
    exportType: "TSX · PNG · HTML .md",
    href: "/playground/growth-poster",
    isNew: true,
  },
  {
    name: "Paper Burn",
    engine: "WebGL1 + Ash Particles",
    exportType: "TSX · Transparent PNG · HTML .md",
    href: "/playground/paper-burn",
  },
  {
    name: "Pixel Prompt Button",
    engine: "Animated SVG Mosaic",
    exportType: "TSX · Editable SVG · HTML .md",
    href: "/playground/pixel-prompt-button",
  },
  {
    name: "Heat Distortion",
    engine: "WebGL1 Refraction",
    exportType: "TSX · PNG · HTML .md",
    href: "/playground/heat-distortion",
  },
];

const FAQS = [
  {
    q: "What is Zombie UI?",
    a: "An open-source (MIT) collection of interactive React, WebGL1 shader, 2D Canvas, and SVG components built for founders, designers, and engineers.",
  },
  {
    q: "Do I need to install an npm package?",
    a: "No. Every component is self-contained with zero external animation or UI dependencies—copy or download the TSX file directly into your project.",
  },
  {
    q: "How does it work with Figma and Figma Make?",
    a: "Each playground includes 1-click Copy SVG / Copy PNG for Figma canvas, plus Copy for Figma Make which exports a standalone HTML .md file.",
  },
  {
    q: "Who maintains Zombie UI?",
    a: "Zombie UI is an open-source project maintained on GitHub (oneiroi-s/zombie-ui) under the permissive MIT license.",
  },
];

export function IntroductionClient() {
  const [activeToc, setActiveToc] = React.useState("overview");
  const [audience, setAudience] = React.useState<AudienceId>("founders");
  const [openFaq, setOpenFaq] = React.useState<number | null>(0);

  const currentAudience = AUDIENCES[audience];

  return (
    <div className="min-h-screen bg-[#09090b] text-[#f4f4f5] flex flex-col font-sans">
      <div className="flex-1 grid grid-cols-1 md:grid-cols-[220px_minmax(0,1fr)] xl:grid-cols-[244px_minmax(0,1fr)_216px] max-w-[1480px] w-full mx-auto">
        <DocsLeftSidebar activeHref="/introduction" />

        <main className="min-w-0 w-full mx-auto px-4 py-6 pb-16 md:px-11 md:pt-9 md:pb-24 flex flex-col gap-11 max-w-[820px]">
          {/* 1. OVERVIEW */}
          <section id="overview" className="flex flex-col gap-3.5">
            <div className="text-[11.5px] font-semibold tracking-[0.08em] uppercase text-[#facc15]">
              Introduction
            </div>
            <h1 className="m-0 text-[34px] leading-[1.16] font-semibold tracking-[-0.03em] text-[#fafafa]">
             Interactive UI
for React & Figma Make
            </h1>
            <p className="m-0 text-[15.5px] leading-[1.65] text-[#a1a1aa] max-w-[600px]">
              Zombie UI is an open-source collection of zero-dependency React
              components and standalone HTML specs built for founders,
              designers, and engineers.
            </p>
            <div className="flex flex-wrap items-center gap-2.5 mt-1">
              <Link
                href="/docs/react"
                className="inline-flex items-center h-9 px-[15px] rounded-[8px] bg-[#facc15] text-[#09090b] text-[13px] font-semibold no-underline hover:bg-[#fde047] hover:-translate-y-px"
              >
                React Docs
              </Link>
              <Link
                href="/docs/figma-make"
                className="inline-flex items-center h-9 px-3.5 rounded-[8px] border border-[#272730] bg-[#121216] text-[#e4e4e7] text-[13px] font-medium no-underline hover:border-[#3a3a46] hover:bg-[#18181e] hover:-translate-y-px"
              >
                Figma Make Docs
              </Link>
              <a
                href="https://github.com/oneiroi-s/zombie-ui"
                target="_blank"
                rel="noopener noreferrer"
                data-track="github_click"
                data-track-label="GitHub"
                className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-[8px] border border-[#272730] bg-[#121216] text-[#e4e4e7] text-[13px] font-medium no-underline hover:border-[#3a3a46] hover:bg-[#18181e] hover:-translate-y-px"
              >
                <span>GitHub</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </section>

          {/* 2. HOW IT WORKS */}
          <section id="workflow" className="flex flex-col gap-3.5">
            <h2 className="m-0 text-[19px] font-semibold tracking-[-0.02em] text-[#f4f4f5]">
              One playground, two export paths
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="p-[18px] rounded-[12px] border border-[#222229] bg-[#0f0f13] flex flex-col gap-2.5 hover:border-[#32323d]">
                <div className="flex justify-between items-center">
                  <span className="text-[13.5px] font-semibold text-[#f4f4f5]">
                    For Code (React &amp; Next.js)
                  </span>
                  <span className="text-[11.5px] text-[#facc15] font-semibold">
                    .tsx
                  </span>
                </div>
                <p className="m-0 text-[13px] leading-[1.6] text-[#a1a1aa]">
                  Tune props in any playground, then copy a single self-contained
                  file with zero npm dependencies.
                </p>
                <div className="font-mono text-[12px] px-[11px] py-[9px] rounded-[8px] bg-[#09090c] border border-[#1e1e25] text-[#e4e4e7] overflow-x-auto whitespace-nowrap">
                  import &#123; SilkDesignsCard &#125; from &quot;@/components/ui/silk-designs-card&quot;
                </div>
              </div>

              <div className="p-[18px] rounded-[12px] border border-[#222229] bg-[#0f0f13] flex flex-col gap-2.5 hover:border-[#32323d]">
                <div className="flex justify-between items-center">
                  <span className="text-[13.5px] font-semibold text-[#f4f4f5]">
                    For Design (Figma &amp; Figma Make)
                  </span>
                  <span className="text-[11.5px] text-[#facc15] font-semibold">
                    .svg / .md
                  </span>
                </div>
                <p className="m-0 text-[13px] leading-[1.6] text-[#a1a1aa]">
                  Paste editable SVG vectors into Figma, or export a compact
                  HTML <code className="text-[#e4e4e7]">.md</code> spec for
                  Figma Make.
                </p>
                <div className="font-mono text-[12px] px-[11px] py-[9px] rounded-[8px] bg-[#09090c] border border-[#1e1e25] text-[#e4e4e7] overflow-x-auto whitespace-nowrap inline-flex items-center gap-1.5">
                  <span>Copy for Figma Make</span>
                  <ArrowRight className="h-3.5 w-3.5 text-[#facc15] shrink-0" aria-hidden="true" />
                  <span>Paste into prompt</span>
                </div>
              </div>
            </div>
          </section>

          {/* 3. INTERACTIVE AUDIENCE SWITCHER */}
          <section id="built-for" className="flex flex-col gap-3.5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="m-0 text-[19px] font-semibold tracking-[-0.02em] text-[#f4f4f5]">
                Built for your workflow
              </h2>
              <div
                className="inline-flex gap-1 p-1 rounded-[10px] border border-[#222229] bg-[#0f0f13] self-start"
                role="tablist"
                aria-label="Target audience"
              >
                {(["founders", "designers", "engineers"] as AudienceId[]).map((id) => (
                  <button
                    key={id}
                    type="button"
                    role="tab"
                    aria-selected={audience === id}
                    onClick={() => setAudience(id)}
                    className={`h-8 px-[13px] rounded-[7px] border text-[12.5px] cursor-pointer ${
                      audience === id
                        ? "bg-[rgba(250,204,21,0.14)] border-[rgba(250,204,21,0.34)] text-[#facc15] font-semibold"
                        : "border-transparent bg-transparent text-[#a1a1aa] font-medium hover:text-[#f4f4f5]"
                    }`}
                  >
                    {AUDIENCES[id].label}
                  </button>
                ))}
              </div>
            </div>

            <div className="p-[18px] rounded-[12px] border border-[#222229] bg-[#0f0f13] flex flex-col gap-3.5 hover:border-[#32323d]">
              <div className="text-[15px] font-medium text-[#f4f4f5] leading-[1.5]">
                {currentAudience.headline}
              </div>
              <ul className="m-0 p-0 list-none flex flex-col gap-2">
                {currentAudience.points.map((point) => (
                  <li
                    key={point}
                    className="flex items-start gap-[9px] text-[13.5px] leading-[1.5] text-[#d4d4d8]"
                  >
                    <span className="text-[#facc15] font-bold">&bull;</span>
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
              <div>
                <Link
                  href={currentAudience.ctaHref}
                  className="inline-flex items-center gap-1 text-[13px] font-semibold text-[#facc15] no-underline"
                >
                  <span>{currentAudience.ctaLabel}</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </section>

          {/* 4. COMPONENTS AT A GLANCE */}
          <section id="components" className="flex flex-col gap-3">
            <h2 className="m-0 text-[19px] font-semibold tracking-[-0.02em] text-[#f4f4f5]">
              Components
            </h2>
            <div className="rounded-[12px] border border-[#222229] bg-[#0f0f13] overflow-hidden">
              {COMPONENTS_LIST.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="flex items-center justify-between gap-3 px-3.5 py-3 border-b border-[#1c1c22] last:border-b-0 no-underline text-inherit hover:bg-[#141419]"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="text-[13.5px] font-semibold text-[#f4f4f5]">
                      {item.name}
                    </span>
                    {item.isNew && (
                      <span className="text-[10.5px] font-semibold px-[7px] py-[1px] rounded-full bg-[rgba(250,204,21,0.16)] text-[#facc15] border border-[rgba(250,204,21,0.32)]">
                        New
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-[12px] text-[#71717a]">
                      {item.engine}
                    </span>
                    <span className="text-[12px] text-[#a1a1aa] font-mono">
                      {item.exportType}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 text-[#facc15]" aria-hidden="true" />
                  </div>
                </Link>
              ))}
            </div>
          </section>

          {/* 5. ACCORDION FAQ + ABOUT */}
          <section id="faq" className="flex flex-col gap-3">
            <h2 className="m-0 text-[19px] font-semibold tracking-[-0.02em] text-[#f4f4f5]">
              FAQ &amp; License
            </h2>
            <div className="rounded-[12px] border border-[#222229] bg-[#0f0f13] overflow-hidden">
              {FAQS.map((item, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div key={item.q} className="border-b border-[#1e1e25] last:border-b-0">
                    <button
                      type="button"
                      className="w-full px-4 py-3.5 border-0 bg-transparent text-[#f4f4f5] text-[13.5px] font-medium text-left flex items-center justify-between gap-3 cursor-pointer hover:bg-[#131318]"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                    >
                      <span>{item.q}</span>
                      <span
                        className={`text-[15px] leading-none ${
                          isOpen ? "text-[#facc15]" : "text-[#71717a]"
                        }`}
                      >
                        {isOpen ? "−" : "+"}
                      </span>
                    </button>
                    {isOpen && (
                      <div className="px-4 pb-3.5 text-[13px] leading-[1.65] text-[#a1a1aa]">
                        {item.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          <footer className="pt-6 border-t border-[#1e1e24] flex flex-wrap items-center justify-between gap-3 text-[12.5px] text-[#71717a]">
            <span>Zombie UI — MIT Open Source</span>
            <nav aria-label="Related links" className="flex flex-wrap gap-4">
              <Link href="/" className="text-[#a1a1aa] no-underline hover:text-[#f4f4f5]">
                Home
              </Link>
              <Link href="/docs/react" className="text-[#a1a1aa] no-underline hover:text-[#f4f4f5]">
                React Docs
              </Link>
              <Link href="/docs/figma-make" className="text-[#a1a1aa] no-underline hover:text-[#f4f4f5]">
                Figma Make Docs
              </Link>
              <a href="/sitemap.xml" className="text-[#a1a1aa] no-underline hover:text-[#f4f4f5]">
                Sitemap
              </a>
              <a href="/llms.txt" className="text-[#a1a1aa] no-underline hover:text-[#f4f4f5]">
                llms.txt
              </a>
              <a
                href="https://github.com/oneiroi-s/zombie-ui"
                target="_blank"
                rel="noopener noreferrer"
                data-track="github_click"
                data-track-label="GitHub"
                className="text-[#a1a1aa] no-underline hover:text-[#f4f4f5]"
              >
                GitHub
              </a>
            </nav>
          </footer>
        </main>

        <aside
          className="hidden xl:block px-[18px] py-7 sticky top-0 h-screen overflow-y-auto"
          aria-label="On this page"
        >
          <div className="text-[12px] font-semibold text-[#e4e4e7] mb-2.5">
            On this page
          </div>
          <nav className="flex flex-col border-l border-[#24242b]">
            {TOC_ITEMS.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={() => setActiveToc(item.id)}
                className={`px-3.5 py-1.5 text-[12.5px] no-underline border-l-2 -ml-px transition-[color,border-color,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:translate-x-[2px] ${
                  activeToc === item.id
                    ? "text-[#facc15] font-medium border-[#facc15]"
                    : "text-[#8b8b97] border-transparent hover:text-[#e4e4e7]"
                }`}
              >
                {item.label}
              </a>
            ))}
          </nav>
        </aside>
      </div>
    </div>
  );
}
