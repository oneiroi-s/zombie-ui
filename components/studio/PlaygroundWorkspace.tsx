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
  "/playground/card-reveal": {
    title: "Card Reveal",
    description:
      "Dark studio grid hero with 16 drifting Stoic tags, pointer parallax, 4 corner registration marks, and a clip-path photo reveal card.",
    importLine: 'import { CardReveal } from "@/components/ui/card-reveal"',
    componentName: "CardReveal",
    filePath: "components/ui/card-reveal.tsx",
    howItWorks:
      "Draws a CSS linear-gradient grid aligned to the central card (--cw × --ch), animates 16 monospace tags with requestAnimationFrame sinusoidal drift and pointer parallax, and scrubs or toggles revealProgress to expand the card and open the photo via CSS clip-path inset().",
    props: [
      { name: "headline", type: "string", defaultVal: '"Have an idea?\\nWe\'ll make it real."', desc: "Card headline text (supports newlines)" },
      { name: "revealProgress", type: "number", defaultVal: "undefined (click toggle)", desc: "Optional controlled 0..1 reveal scrub progress" },
      { name: "driftSpeed", type: "number", defaultVal: "1", desc: "Multiplier for tag sinusoidal drift speed" },
      { name: "parallaxStrength", type: "number", defaultVal: "40", desc: "Pointer parallax offset in pixels" },
      { name: "showTags", type: "boolean", defaultVal: "true", desc: "Toggle floating monospace tags" },
      { name: "showMarks", type: "boolean", defaultVal: "true", desc: "Toggle 4 colored corner registration marks" },
    ],
  },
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
    <div className="min-h-screen bg-[#09090b] text-[#f4f4f5] flex flex-col font-sans">
      <div className="flex-1 grid grid-cols-1 md:grid-cols-[220px_minmax(0,1fr)] xl:grid-cols-[244px_minmax(0,1fr)_350px] max-w-[1640px] w-full mx-auto">
        <DocsLeftSidebar activeHref={activeHref} />

        {/* CENTER MAIN DOCUMENTATION & PLAYGROUND */}
        <main className="min-w-0 w-full max-w-[960px] mx-auto px-4 py-5 pb-16 md:px-8 md:pt-7 md:pb-[88px] flex flex-col gap-7">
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

            <div className="rounded-[10px] border border-[#222229] bg-[#0e0e12] overflow-hidden">
              <div className="flex items-center justify-between px-3 py-[9px] border-b border-[#1e1e25] bg-[#111116]">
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

              <pre className="m-0 px-4 py-3.5 overflow-x-auto font-mono text-[12.5px] leading-[1.6] text-[#d4d4d8]">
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
            <div className="rounded-[10px] border border-[#222229] bg-[#0e0e12] overflow-hidden">
              <div className="flex items-center justify-between px-3 py-[9px] border-b border-[#1e1e25] bg-[#111116]">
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
              <pre className="m-0 px-4 py-3.5 overflow-x-auto font-mono text-[12.5px] leading-[1.6] text-[#d4d4d8]">
                <code>{meta.importLine}</code>
              </pre>
            </div>

            {/* Live configured JSX block */}
            <div className="rounded-[10px] border border-[#222229] bg-[#0e0e12] overflow-hidden">
              <div className="flex items-center justify-between px-3 py-[9px] border-b border-[#1e1e25] bg-[#111116]">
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
              <pre className="m-0 px-4 py-3.5 overflow-x-auto font-mono text-[12.5px] leading-[1.6] text-[#d4d4d8]">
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

            <div className="rounded-[10px] border border-[#222229] bg-[#0e0e12] overflow-hidden">
              <table className="w-full border-collapse text-[13px] [&_th]:text-left [&_th]:px-3 [&_th]:py-2.5 [&_th]:text-[11.5px] [&_th]:font-semibold [&_th]:text-[#8b8b97] [&_th]:border-b [&_th]:border-[#24242b] [&_td]:px-3 [&_td]:py-[11px] [&_td]:border-b [&_td]:border-[#1b1b22] [&_td]:text-[#d4d4d8] [&_td]:align-top">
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

        {/* RIGHT SIDEBAR: Interactive Control Panel */}
        <aside
          id="props-controls"
          className="border-t xl:border-t-0 xl:border-l border-[#1e1e24] bg-[#09090b] p-4 flex flex-col gap-3 xl:sticky xl:top-0 xl:h-screen xl:overflow-y-auto"
          aria-label="Interactive component props"
        >
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              data-track="panel_download_tsx"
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
              className="flex-1 h-9 px-3 rounded-[8px] bg-[#facc15] border border-[#eab308] text-[#141413] text-[12.5px] font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer hover:bg-[#fde047]"
            >
              <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path
                  d="M8 2.5v7.5m0 0l-3-3m3 3l3-3M2.5 11.5v1.25c0 .41.34.75.75.75h9.5c.41 0 .75-.34.75-.75V11.5"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span>Download TSX</span>
            </button>
            <button
              type="button"
              data-track="panel_copy_jsx"
              onClick={() => {
                onCopyJsx();
                flashCopy("jsx");
              }}
              className="h-9 px-3 rounded-[8px] border border-[#272730] bg-[#141418] text-[#e4e4e7] text-[12.5px] font-medium inline-flex items-center justify-center cursor-pointer hover:border-[#3a3a46]"
            >
              {copiedBlock === "jsx" ? "Copied" : "Copy JSX"}
            </button>
          </div>

          {panel}
        </aside>
      </div>
    </div>
  );
}
