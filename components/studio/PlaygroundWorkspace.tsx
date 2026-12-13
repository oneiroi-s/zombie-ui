"use client";

import * as React from "react";
import Link from "next/link";
import { type StudioRouteHref } from "@/components/studio/StudioHeader";
import { DocsLeftSidebar } from "@/components/studio/DocsLeftSidebar";
import { copyTextToClipboard } from "@/lib/figma-export";

export interface StudioPresetItem {
  id: string;
  name: string;
  accent: string;
}

export type BackdropTheme = "dots" | "obsidian" | "slate" | "light";

const BACKDROP_STYLES: Record<
  BackdropTheme,
  {
    label: string;
    bgColor: string;
    bgImage: string;
    bgSize: string;
    mutedText: string;
    pillBorder: string;
  }
> = {
  dots: {
    label: "Dot Grid",
    bgColor: "#0a0a0d",
    bgImage: "radial-gradient(rgba(255,255,255,0.08) 1px, transparent 1px)",
    bgSize: "20px 20px",
    mutedText: "#9a9aa6",
    pillBorder: "#272730",
  },
  obsidian: {
    label: "Obsidian",
    bgColor: "#050507",
    bgImage: "none",
    bgSize: "auto",
    mutedText: "#8a8a96",
    pillBorder: "#1f1f26",
  },
  slate: {
    label: "Slate",
    bgColor: "#11131a",
    bgImage:
      "radial-gradient(circle at 50% 45%, rgba(250, 204, 21, 0.1), transparent 62%)",
    bgSize: "100% 100%",
    mutedText: "#a4a8b6",
    pillBorder: "#292c38",
  },
  light: {
    label: "Light",
    bgColor: "#f3f4f8",
    bgImage: "radial-gradient(rgba(15, 23, 42, 0.08) 1px, transparent 1px)",
    bgSize: "20px 20px",
    mutedText: "#4b5563",
    pillBorder: "#d4d8e2",
  },
};

interface ComponentDocsMeta {
  title: string;
  description: string;
  importLine: string;
  componentName: string;
  filePath: string;
  howItWorks: string;
  props: ReadonlyArray<{
    name: string;
    type: string;
    defaultVal: string;
    desc: string;
  }>;
}

const COMPONENT_DOCS_META: Record<string, ComponentDocsMeta> = {
  "/playground/silk-designs-card": {
    title: "Silk Designs Card",
    description:
      "300×300 interactive card with a domain-warped fBm 3D silk WebGL fragment shader, curved SVG cream panel, and 3D pointer tilt.",
    importLine:
      'import { SilkDesignsCard } from "@/components/ui/silk-designs-card"',
    componentName: "SilkDesignsCard",
    filePath: "components/ui/silk-designs-card.tsx",
    howItWorks:
      "The top canvas runs a 5-octave domain-warped fBm height field on the GPU, computes finite-difference surface normals, and lights them from a pointer-steered 3D light with diffuse shading, specular sheen, pink Fresnel rim glow, and film grain. An inline SVG path forms the notched cream shelf below.",
    props: [
      { name: "speed", type: "number", defaultVal: "0.55", desc: "Scrolling speed of the silk height field" },
      { name: "foldScale", type: "number", defaultVal: "2.35", desc: "Spatial scale of the domain-warped folds" },
      { name: "relief", type: "number", defaultVal: "1.45", desc: "Normal-map depth for 3D silk shading" },
      { name: "highlight", type: "number", defaultVal: "0.85", desc: "Specular highlight intensity" },
      { name: "glow", type: "number", defaultVal: "0.72", desc: "Fresnel rim glow strength" },
      { name: "tiltMax", type: "number", defaultVal: "16", desc: "Maximum CSS 3D perspective tilt in degrees" },
    ],
  },
  "/playground/growth-poster": {
    title: "Growth Poster",
    description:
      "Editorial diagonal gradient-band poster with Playfair Display italic serif & Inter typography, film grain, theme presets, and PNG export.",
    importLine:
      'import { GrowthPoster } from "@/components/ui/growth-poster"',
    componentName: "GrowthPoster",
    filePath: "components/ui/growth-poster.tsx",
    howItWorks:
      "Renders diagonal linear-gradient strips across an offscreen-friendly 948×1162 2D canvas with configurable slope, power-curve spread, blur softness, and overlay film grain, topped with cqw-responsive HTML typography and a composited PNG exporter.",
    props: [
      { name: "bands", type: "number", defaultVal: "22", desc: "Number of diagonal gradient bands" },
      { name: "slope", type: "number", defaultVal: "0.22", desc: "Diagonal tilt angle of each band" },
      { name: "curve", type: "number", defaultVal: "1.6", desc: "Power-curve sweep from top to bottom" },
      { name: "blur", type: "number", defaultVal: "5", desc: "Softness blur in pixels" },
      { name: "grain", type: "number", defaultVal: "24", desc: "Overlay noise grain opacity (0–60)" },
      { name: "colors", type: "string[]", defaultVal: "5-stop", desc: "Five hex color stops from dark to light" },
    ],
  },
  "/playground/paper-burn": {
    title: "Paper Burn",
    description:
      "Press-and-hold WebGL button that ignites from your pointer with FBM ember rims, charred carbon edges, drifting ash particles, and a Restore action.",
    importLine: 'import { PaperBurn } from "@/components/ui/paper-burn"',
    componentName: "PaperBurn",
    filePath: "components/ui/paper-burn.tsx",
    howItWorks:
      "A WebGL1 fragment shader computes multi-octave FBM ragged tearing radiating from the ignition origin, rendering incandescent ember filaments and carbonized char while a 2D particle overlay spawns tumbling ash flakes and a built-in Restore button.",
    props: [
      { name: "burnMode", type: '"hold" | "scrub" | "loop"', defaultVal: '"hold"', desc: "Interaction trigger mode" },
      { name: "burnOrigin", type: '"pointer" | "right" | "left" | "edges" | "center"', defaultVal: '"pointer"', desc: "Where combustion ignites" },
      { name: "holdDuration", type: "number", defaultVal: "1400", desc: "Milliseconds to burn completely" },
      { name: "emberColor", type: "string", defaultVal: '"#ff6a1a"', desc: "Incandescent flame front color" },
      { name: "ashIntensity", type: "number", defaultVal: "65", desc: "Density of drifting ash flakes" },
    ],
  },
  "/playground/pixel-prompt-button": {
    title: "Pixel Prompt Button",
    description:
      "Animated SVG pixel-mosaic action pill with cursor-reactive hover waves, customizable grid density, and editable Figma vector export.",
    importLine:
      'import { PixelPromptButton } from "@/components/ui/pixel-prompt-button"',
    componentName: "PixelPromptButton",
    filePath: "components/ui/pixel-prompt-button.tsx",
    howItWorks:
      "Generates a dynamic SVG mosaic grid inside a pill clipPath, animating tile opacities and colors with configurable ambient patterns and cursor-tracked radial ripples while remaining 100% exportable as clean Figma vectors.",
    props: [
      { name: "label", type: "string", defaultVal: '"Generate & copy prompt"', desc: "Button text label" },
      { name: "size", type: '"sm" | "md" | "lg"', defaultVal: '"lg"', desc: "Preset pill dimensions" },
      { name: "animationMode", type: "string", defaultVal: '"dance"', desc: "Ambient tile animation pattern" },
      { name: "hoverEffect", type: "string", defaultVal: '"gradient-1-0"', desc: "Cursor-reactive hover shader mode" },
      { name: "pixelSize", type: "number", defaultVal: "8", desc: "Size of each mosaic cell in px" },
    ],
  },
  "/playground/heat-distortion": {
    title: "Heat Distortion",
    description:
      "Real-time WebGL thermal shimmer and chromatic aberration shader for custom typography or uploaded images with PNG export for Figma.",
    importLine:
      'import { HeatDistortion } from "@/components/ui/heat-distortion"',
    componentName: "HeatDistortion",
    filePath: "components/ui/heat-distortion.tsx",
    howItWorks:
      "Renders typography or an uploaded texture to an offscreen 2D canvas, uploads it as a WebGL1 texture, and samples displaced UV coordinates with multi-frequency sine/turbulence waves, RGB chromatic split, and pointer heat injection.",
    props: [
      { name: "text", type: "string", defaultVal: '"Building Fast..."', desc: "Typography rendered into the shader texture" },
      { name: "strength", type: "number", defaultVal: "1.3", desc: "Overall refraction displacement strength" },
      { name: "speed", type: "number", defaultVal: "1.0", desc: "Thermal wave scroll speed" },
      { name: "chromaticAberration", type: "number", defaultVal: "0.002", desc: "RGB channel split offset" },
      { name: "resolution", type: "number", defaultVal: "1024", desc: "Internal WebGL canvas resolution" },
    ],
  },
};

const SIDEBAR_COMPONENTS: ReadonlyArray<{
  href: StudioRouteHref;
  label: string;
  isNew?: boolean;
}> = [
  { href: "/playground/silk-designs-card", label: "Silk Designs Card", isNew: true },
  { href: "/playground/growth-poster", label: "Growth Poster", isNew: true },
  { href: "/playground/paper-burn", label: "Paper Burn" },
  { href: "/playground/pixel-prompt-button", label: "Pixel Prompt Button" },
  { href: "/playground/heat-distortion", label: "Heat Distortion" },
];

export interface PlaygroundWorkspaceProps {
  activeHref: Exclude<StudioRouteHref, "/">;
  presets: ReadonlyArray<StudioPresetItem>;
  activePresetId: string;
  onSelectPreset: (presetId: string) => void;
  stageContent: React.ReactNode;
  stageActions?:
    | React.ReactNode
    | ((backdrop: BackdropTheme) => React.ReactNode);
  stageNote?: React.ReactNode;
  headerActions?: React.ReactNode;
  statusMsg?: string | null;
  usageSnippet: string;
  sourceCode: string;
  onCopyJsx: () => void;
  onCopyTsx: () => void;
  onResetAll: () => void;
  panel: React.ReactNode;
}

export function getStageButtonStyle(
  backdrop: BackdropTheme,
  active = false
): React.CSSProperties {
  const stageBackdrop = BACKDROP_STYLES[backdrop];
  return {
    height: 28,
    padding: "0 11px",
    borderRadius: 7,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: active ? "#facc15" : stageBackdrop.pillBorder,
    backgroundColor: active
      ? "rgba(250, 204, 21, 0.16)"
      : backdrop === "light"
      ? "#ffffff"
      : "#141418",
    color: active
      ? backdrop === "light"
        ? "#a16207"
        : "#fde047"
      : stageBackdrop.mutedText,
    fontSize: 12,
    fontWeight: 500,
    cursor: "pointer",
  };
}

function CopyIconButton({
  onClick,
  copied,
  label,
}: {
  onClick: () => void;
  copied?: boolean;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      style={{
        height: 26,
        padding: "0 8px",
        borderRadius: 6,
        border: "1px solid #272730",
        backgroundColor: "#141418",
        color: copied ? "#facc15" : "#9a9aa6",
        fontSize: 11.5,
        fontWeight: 500,
        display: "inline-flex",
        alignItems: "center",
        gap: 5,
        cursor: "pointer",
      }}
    >
      {copied ? (
        <>
          <svg width="12" height="12" viewBox="0 0 16 16" fill="none">
            <path
              d="M3.5 8.5L6.5 11.5L12.5 5"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span>Copied</span>
        </>
      ) : (
        <svg width="13" height="13" viewBox="0 0 16 16" fill="none">
          <rect
            x="5.5"
            y="5.5"
            width="8"
            height="8"
            rx="1.5"
            stroke="currentColor"
            strokeWidth="1.3"
          />
          <path
            d="M3.5 10.5H3a1.5 1.5 0 0 1-1.5-1.5V3A1.5 1.5 0 0 1 3 1.5h6A1.5 1.5 0 0 1 10.5 3v.5"
            stroke="currentColor"
            strokeWidth="1.3"
            strokeLinecap="round"
          />
        </svg>
      )}
    </button>
  );
}

export function PlaygroundWorkspace({
  activeHref,
  presets,
  activePresetId,
  onSelectPreset,
  stageContent,
  stageActions,
  stageNote,
  headerActions,
  statusMsg,
  usageSnippet,
  sourceCode,
  onCopyJsx,
  onCopyTsx,
  onResetAll,
  panel,
}: PlaygroundWorkspaceProps) {
  const [sidebarQuery, setSidebarQuery] = React.useState("");
  const [backdrop, setBackdrop] = React.useState<BackdropTheme>("dots");
  const [installTab, setInstallTab] = React.useState<"tsx" | "path">("tsx");
  const [copiedBlock, setCopiedBlock] = React.useState<
    "install" | "import" | "jsx" | "tsx" | null
  >(null);
  const [activeToc, setActiveToc] = React.useState<string>("preview");

  const stageBackdrop = BACKDROP_STYLES[backdrop];

  const meta = COMPONENT_DOCS_META[activeHref] ?? {
    title: "Component Playground",
    description: "Interactive React component playground.",
    importLine: "",
    componentName: "Component",
    filePath: "components/ui/",
    howItWorks: "",
    props: [],
  };

  const filteredComponents = SIDEBAR_COMPONENTS.filter((c) =>
    c.label.toLowerCase().includes(sidebarQuery.trim().toLowerCase())
  );

  const flashCopy = (key: "install" | "import" | "jsx" | "tsx") => {
    setCopiedBlock(key);
    window.setTimeout(() => setCopiedBlock(null), 1600);
  };

  const tocItems = [
    { id: "preview", label: "Preview" },
    { id: "props-controls", label: "Interactive Props" },
    { id: "installation", label: "Installation" },
    { id: "usage", label: "Usage" },
    { id: "how-it-works", label: "How it works" },
    { id: "props-table", label: "Props" },
  ];

  return (
    <div className="docs-shell">
      <style>{`
        .docs-shell {
          min-height: 100vh;
          background-color: #09090b;
          color: #f4f4f5;
          display: flex;
          flex-direction: column;
          font-family: "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
        }

        .docs-grid {
          flex: 1;
          display: grid;
          grid-template-columns: 244px minmax(0, 1fr) 204px;
          max-width: 1480px;
          width: 100%;
          margin: 0 auto;
        }

        .docs-left {
          border-right: 1px solid #1e1e24;
          padding: 16px 12px 32px;
          position: sticky;
          top: 0;
          height: 100vh;
          overflow-y: auto;
          display: flex;
          flex-direction: column;
          gap: 18px;
          background-color: #09090b;
        }

        .docs-center {
          min-width: 0;
          width: 100%;
          max-width: 920px;
          margin: 0 auto;
          padding: 28px 40px 88px;
          display: flex;
          flex-direction: column;
          gap: 28px;
        }

        .docs-right {
          padding: 28px 18px;
          position: sticky;
          top: 0;
          height: 100vh;
          overflow-y: auto;
        }

        .docs-section-label {
          font-size: 10.5px;
          font-weight: 600;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          color: #71717a;
          padding: 0 10px;
          margin-bottom: 6px;
        }

        .docs-nav-item {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          padding: 7px 10px;
          border-radius: 7px;
          font-size: 13px;
          font-weight: 500;
          color: #a1a1aa;
          text-decoration: none;
          transition: background-color 120ms ease, color 120ms ease;
        }

        .docs-nav-item:hover {
          background-color: #141418;
          color: #f4f4f5;
        }

        .docs-nav-item[data-active="true"] {
          background-color: #18181d;
          color: #ffffff;
        }

        .docs-new-badge {
          font-size: 10.5px;
          font-weight: 600;
          padding: 1px 7px;
          border-radius: 9999px;
          background-color: rgba(250, 204, 21, 0.16);
          color: #facc15;
          border: 1px solid rgba(250, 204, 21, 0.32);
        }

        /* Make StudioPanel sections inside center column look like the screenshot's Props card */
        .studio-props-sections {
          display: flex;
          flex-direction: column;
        }

        .studio-props-sections > div > div:last-child {
          display: grid !important;
          grid-template-columns: repeat(auto-fit, minmax(190px, 1fr));
          gap: 10px !important;
        }

        .docs-code-card {
          border-radius: 10px;
          border: 1px solid #222229;
          background-color: #0e0e12;
          overflow: hidden;
        }

        .docs-code-head {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 9px 12px;
          border-bottom: 1px solid #1e1e25;
          background-color: #111116;
        }

        .docs-code-pre {
          margin: 0;
          padding: 14px 16px;
          overflow-x: auto;
          font-family: var(--font-mono);
          font-size: 12.5px;
          line-height: 1.6;
          color: #d4d4d8;
        }

        .docs-toc-list {
          display: flex;
          flex-direction: column;
          border-left: 1px solid #24242b;
        }

        .docs-toc-link {
          padding: 6px 14px;
          font-size: 12.5px;
          color: #8b8b97;
          text-decoration: none;
          border-left: 2px solid transparent;
          margin-left: -1px;
          transition: color 120ms ease, border-color 120ms ease;
        }

        .docs-toc-link:hover {
          color: #e4e4e7;
        }

        .docs-toc-link[data-active="true"] {
          color: #ffffff;
          font-weight: 500;
          border-left-color: #e4e4e7;
        }

        .docs-props-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 13px;
        }

        .docs-props-table th {
          text-align: left;
          padding: 10px 12px;
          font-size: 11.5px;
          font-weight: 600;
          color: #8b8b97;
          border-bottom: 1px solid #24242b;
        }

        .docs-props-table td {
          padding: 11px 12px;
          border-bottom: 1px solid #1b1b22;
          color: #d4d4d8;
          vertical-align: top;
        }

        @media (max-width: 1120px) {
          .docs-grid {
            grid-template-columns: 220px minmax(0, 1fr);
          }
          .docs-right {
            display: none;
          }
        }

        @media (max-width: 780px) {
          .docs-grid {
            grid-template-columns: 1fr;
          }
          .docs-left {
            position: static;
            height: auto;
            border-right: none;
            border-bottom: 1px solid #1e1e24;
          }
          .docs-center {
            padding: 20px 16px 64px;
          }
        }
      `}</style>

      <div className="docs-grid">
        <DocsLeftSidebar activeHref={activeHref} />

        {/* CENTER MAIN DOCUMENTATION & PLAYGROUND */}
        <main className="docs-center">
          {/* Header Row */}
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "flex-start",
              justifyContent: "space-between",
              gap: 16,
            }}
          >
            <div style={{ maxWidth: 620 }}>
              <h1
                style={{
                  margin: 0,
                  fontSize: 28,
                  fontWeight: 600,
                  letterSpacing: "-0.025em",
                  color: "#f4f4f5",
                }}
              >
                {meta.title}
              </h1>
              <p
                style={{
                  margin: "8px 0 0",
                  fontSize: 14.5,
                  lineHeight: 1.55,
                  color: "#9a9aa6",
                }}
              >
                {meta.description}
              </p>
            </div>

            <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8 }}>
              {statusMsg && (
                <span
                  role="status"
                  style={{
                    fontSize: 12,
                    color: "#fde047",
                    backgroundColor: "rgba(250, 204, 21, 0.14)",
                    border: "1px solid rgba(250, 204, 21, 0.35)",
                    borderRadius: 6,
                    padding: "5px 10px",
                  }}
                >
                  {statusMsg}
                </span>
              )}
              {headerActions}
            </div>
          </div>

          {/* PREVIEW STAGE CARD */}
          <section id="preview" aria-label="Interactive component preview">
            <div
              style={{
                borderRadius: 14,
                border: "1px solid #24242b",
                backgroundColor: stageBackdrop.bgColor,
                backgroundImage: stageBackdrop.bgImage,
                backgroundSize: stageBackdrop.bgSize,
                overflow: "hidden",
              }}
            >
              {/* Top Stage Bar: Presets & Backdrop */}
              <div
                style={{
                  padding: "10px 14px",
                  borderBottom: "1px solid rgba(255,255,255,0.06)",
                  backgroundColor:
                    backdrop === "light"
                      ? "rgba(255,255,255,0.85)"
                      : "rgba(13,13,17,0.82)",
                  display: "flex",
                  flexWrap: "wrap",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 10,
                }}
              >
                <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 6 }}>
                  {presets.map((preset) => {
                    const active = activePresetId === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => onSelectPreset(preset.id)}
                        style={{
                          height: 26,
                          padding: "0 10px",
                          borderRadius: 7,
                          borderWidth: 1,
                          borderStyle: "solid",
                          borderColor: active ? "#facc15" : "#272730",
                          backgroundColor: active
                            ? "rgba(250, 204, 21, 0.16)"
                            : "#15151a",
                          color: active ? "#ffffff" : "#b8b8c2",
                          fontSize: 11.5,
                          fontWeight: 500,
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 6,
                          cursor: "pointer",
                        }}
                      >
                        <span
                          style={{
                            width: 7,
                            height: 7,
                            borderRadius: 999,
                            backgroundColor: preset.accent,
                          }}
                        />
                        {preset.name}
                      </button>
                    );
                  })}
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                  {(Object.keys(BACKDROP_STYLES) as BackdropTheme[]).map(
                    (key) => {
                      const active = backdrop === key;
                      return (
                        <button
                          key={key}
                          type="button"
                          onClick={() => setBackdrop(key)}
                          style={{
                            height: 25,
                            padding: "0 9px",
                            borderRadius: 6,
                            border: active
                              ? "1px solid #32323c"
                              : "1px solid transparent",
                            backgroundColor: active ? "#24242a" : "transparent",
                            color: active
                              ? "#ffffff"
                              : backdrop === "light"
                              ? "#4b5563"
                              : "#8b8b97",
                            fontSize: 11.5,
                            fontWeight: 500,
                            cursor: "pointer",
                          }}
                        >
                          {BACKDROP_STYLES[key].label}
                        </button>
                      );
                    }
                  )}
                </div>
              </div>

              {/* Stage Canvas */}
              <div
                style={{
                  minHeight: 380,
                  padding: "36px 24px",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 20,
                }}
              >
                {stageContent}

                <div
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 8,
                  }}
                >
                  {typeof stageActions === "function"
                    ? stageActions(backdrop)
                    : stageActions}
                </div>

                {stageNote && (
                  <div
                    style={{
                      fontSize: 12,
                      color: backdrop === "light" ? "#a16207" : "#fde047",
                      textAlign: "center",
                    }}
                  >
                    {stageNote}
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* PROPS / INTERACTIVE CONTROLS CARD */}
          <section id="props-controls" aria-label="Interactive component props">
            {panel}
          </section>

          {/* INSTALLATION SECTION */}
          <section
            id="installation"
            style={{ display: "flex", flexDirection: "column", gap: 12 }}
          >
            <h2
              style={{
                margin: 0,
                fontSize: 20,
                fontWeight: 600,
                letterSpacing: "-0.02em",
                color: "#f4f4f5",
              }}
            >
              Installation
            </h2>

            <div className="docs-code-card">
              <div className="docs-code-head">
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span
                    style={{
                      width: 14,
                      height: 14,
                      borderRadius: 3,
                      backgroundColor: "#f59e0b",
                      display: "inline-block",
                    }}
                  />
                  <span style={{ fontSize: 12, fontWeight: 500, color: "#d4d4d8" }}>
                    {meta.filePath}
                  </span>
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <button
                    type="button"
                    onClick={() =>
                      setInstallTab((t) => (t === "tsx" ? "path" : "tsx"))
                    }
                    style={{
                      height: 26,
                      padding: "0 8px",
                      borderRadius: 6,
                      border: "1px solid #272730",
                      backgroundColor: "#141418",
                      color: "#a1a1aa",
                      fontSize: 11.5,
                      cursor: "pointer",
                    }}
                  >
                    {installTab === "tsx" ? "Show Full TSX" : "Show Copy Path"}
                  </button>
                  <button
                    type="button"
                    data-track="download_tsx"
                    data-track-component={meta.filePath}
                    onClick={() => {
                      const fileName =
                        meta.filePath.split("/").pop() || "component.tsx";
                      const blob = new Blob([sourceCode], {
                        type: "text/plain;charset=utf-8",
                      });
                      const url = URL.createObjectURL(blob);
                      const a = document.createElement("a");
                      a.href = url;
                      a.download = fileName;
                      a.click();
                      URL.revokeObjectURL(url);
                    }}
                    style={{
                      height: 26,
                      padding: "0 8px",
                      borderRadius: 6,
                      border: "1px solid #272730",
                      backgroundColor: "#141418",
                      color: "#a1a1aa",
                      fontSize: 11.5,
                      cursor: "pointer",
                    }}
                  >
                    Download TSX
                  </button>
                  <CopyIconButton
                    label="Copy component TSX"
                    copied={copiedBlock === "tsx"}
                    onClick={() => {
                      onCopyTsx();
                      flashCopy("tsx");
                    }}
                  />
                </div>
              </div>

              <pre className="docs-code-pre">
                <code>
                  {installTab === "tsx"
                    ? `// Copy ${meta.filePath} into your project (zero external dependencies)\n// Click the copy button above to copy the full TSX source.`
                    : sourceCode}
                </code>
              </pre>
            </div>
          </section>

          {/* USAGE SECTION */}
          <section
            id="usage"
            style={{ display: "flex", flexDirection: "column", gap: 12 }}
          >
            <h2
              style={{
                margin: 0,
                fontSize: 20,
                fontWeight: 600,
                letterSpacing: "-0.02em",
                color: "#f4f4f5",
              }}
            >
              Usage
            </h2>

            {/* Import block */}
            <div className="docs-code-card">
              <div className="docs-code-head">
                <span style={{ fontSize: 11.5, color: "#71717a" }}>Import</span>
                <CopyIconButton
                  label="Copy import"
                  copied={copiedBlock === "import"}
                  onClick={() => {
                    copyTextToClipboard(meta.importLine);
                    flashCopy("import");
                  }}
                />
              </div>
              <pre className="docs-code-pre">
                <code>{meta.importLine}</code>
              </pre>
            </div>

            {/* Live configured JSX block */}
            <div className="docs-code-card">
              <div className="docs-code-head">
                <span style={{ fontSize: 11.5, color: "#71717a" }}>
                  Live JSX (updates with controls above)
                </span>
                <CopyIconButton
                  label="Copy live JSX"
                  copied={copiedBlock === "jsx"}
                  onClick={() => {
                    onCopyJsx();
                    flashCopy("jsx");
                  }}
                />
              </div>
              <pre className="docs-code-pre">
                <code>{usageSnippet}</code>
              </pre>
            </div>
          </section>

          {/* HOW IT WORKS SECTION */}
          <section
            id="how-it-works"
            style={{ display: "flex", flexDirection: "column", gap: 10 }}
          >
            <h2
              style={{
                margin: 0,
                fontSize: 20,
                fontWeight: 600,
                letterSpacing: "-0.02em",
                color: "#f4f4f5",
              }}
            >
              How it works
            </h2>
            <p
              style={{
                margin: 0,
                fontSize: 14,
                lineHeight: 1.65,
                color: "#9a9aa6",
                maxWidth: 700,
              }}
            >
              {meta.howItWorks}
            </p>
          </section>

          {/* PROPS REFERENCE TABLE */}
          <section
            id="props-table"
            style={{ display: "flex", flexDirection: "column", gap: 12 }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <h2
                style={{
                  margin: 0,
                  fontSize: 20,
                  fontWeight: 600,
                  letterSpacing: "-0.02em",
                  color: "#f4f4f5",
                }}
              >
                Props
              </h2>
              <button
                type="button"
                onClick={onResetAll}
                style={{
                  height: 28,
                  padding: "0 10px",
                  borderRadius: 6,
                  border: "1px solid #24242b",
                  backgroundColor: "#141418",
                  color: "#a1a1aa",
                  fontSize: 12,
                  cursor: "pointer",
                }}
              >
                Reset defaults
              </button>
            </div>

            <div className="docs-code-card">
              <table className="docs-props-table">
                <thead>
                  <tr>
                    <th>Prop</th>
                    <th>Type</th>
                    <th>Default</th>
                    <th>Description</th>
                  </tr>
                </thead>
                <tbody>
                  {meta.props.map((p) => (
                    <tr key={p.name}>
                      <td style={{ fontFamily: "var(--font-mono)", color: "#fde047" }}>
                        {p.name}
                      </td>
                      <td style={{ fontFamily: "var(--font-mono)", color: "#a1a1aa" }}>
                        {p.type}
                      </td>
                      <td style={{ fontFamily: "var(--font-mono)", color: "#e4e4e7" }}>
                        {p.defaultVal}
                      </td>
                      <td style={{ color: "#9a9aa6" }}>{p.desc}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <footer
            style={{
              paddingTop: 24,
              borderTop: "1px solid #1e1e24",
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 12,
              fontSize: 12.5,
              color: "#71717a",
            }}
          >
            <span>Zombie UI — MIT Open Source</span>
            <nav aria-label="Related links" style={{ display: "flex", flexWrap: "wrap", gap: 16 }}>
              <Link href="/" style={{ color: "#a1a1aa", textDecoration: "none" }}>
                Home
              </Link>
              <Link href="/introduction" style={{ color: "#a1a1aa", textDecoration: "none" }}>
                Introduction
              </Link>
              <Link href="/docs/react" style={{ color: "#a1a1aa", textDecoration: "none" }}>
                React Docs
              </Link>
              <Link href="/docs/figma-make" style={{ color: "#a1a1aa", textDecoration: "none" }}>
                Figma Make Docs
              </Link>
              <a href="/sitemap.xml" style={{ color: "#a1a1aa", textDecoration: "none" }}>
                Sitemap
              </a>
              <a
                href="https://github.com/oneiroi-s/zombie-ui"
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: "#a1a1aa", textDecoration: "none" }}
              >
                GitHub
              </a>
            </nav>
          </footer>
        </main>

        {/* RIGHT SIDEBAR: On this page */}
        <aside className="docs-right" aria-label="On this page">
          <div
            style={{
              fontSize: 12,
              fontWeight: 600,
              color: "#e4e4e7",
              marginBottom: 10,
            }}
          >
            On this page
          </div>
          <nav className="docs-toc-list">
            {tocItems.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                className="docs-toc-link"
                data-active={activeToc === item.id}
                onClick={() => setActiveToc(item.id)}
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
