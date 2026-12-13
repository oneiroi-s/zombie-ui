"use client";

import * as React from "react";
import {
  DEFAULT_CARD_REVEAL_CONFIG,
  type CardRevealConfig,
} from "@/components/ui/card-reveal";
import {
  StudioColorRow,
  StudioFileRow,
  StudioPanel,
  StudioSection,
  StudioSlider,
  StudioTextarea,
  StudioToggle,
} from "@/components/studio/StudioControls";

export const CARD_REVEAL_PRESETS: ReadonlyArray<{
  id: string;
  name: string;
  accent: string;
  config: Partial<CardRevealConfig>;
}> = [
  {
    id: "Stoic-grid",
    name: "Stoic Grid",
    accent: "#ff6a1a",
    config: {
      ...DEFAULT_CARD_REVEAL_CONFIG,
    },
  },
  {
    id: "Revealed",
    name: "Revealed",
    accent: "#3fc1f0",
    config: {
      ...DEFAULT_CARD_REVEAL_CONFIG,
      revealProgress: 1,
    },
  },
  {
    id: "Paper-editorial",
    name: "Paper Editorial",
    accent: "#facc15",
    config: {
      ...DEFAULT_CARD_REVEAL_CONFIG,
      backgroundColor: "#f3f1ea",
      gridColor: "#dcd8cc",
      cardColor: "#141413",
      inkColor: "#faf9f5",
    },
  },
];

export function CardRevealControlPanel({
  config,
  onPatch,
  onResetAll,
  onImageFileSelect,
  onClearImage,
  imageFileName,
  width = 320,
}: {
  config: CardRevealConfig;
  onPatch: (partial: Partial<CardRevealConfig>) => void;
  onResetAll: () => void;
  onImageFileSelect: (file: File) => void;
  onClearImage: () => void;
  imageFileName: string | null;
  width?: number;
}) {
  return (
    <StudioPanel title="Card Reveal" onResetAll={onResetAll} width={width}>
      <StudioSection title="Reveal & Content">
        <StudioSlider
          label="Reveal Progress"
          value={config.revealProgress}
          min={0}
          max={1}
          step={0.01}
          formatValue={(v) => `${Math.round(v * 100)}%`}
          onChange={(v) => onPatch({ revealProgress: v })}
        />
        <StudioTextarea
          label="Headline"
          value={config.headline}
          rows={2}
          onChange={(v) => onPatch({ headline: v })}
        />
        <StudioTextarea
          label="Brand Mark"
          value={config.brandMark}
          rows={1}
          onChange={(v) => onPatch({ brandMark: v })}
        />
        <StudioFileRow
          label="Reveal Photo"
          fileName={imageFileName}
          accept="image/png,image/jpeg,image/webp,image/gif"
          onFileSelect={onImageFileSelect}
          onClear={onClearImage}
        />
      </StudioSection>

      <StudioSection title="Motion & Layers">
        <StudioSlider
          label="Drift Speed"
          value={config.driftSpeed}
          min={0}
          max={2.5}
          step={0.05}
          formatValue={(v) => `${v.toFixed(2)}x`}
          onChange={(v) => onPatch({ driftSpeed: v })}
        />
        <StudioSlider
          label="Parallax"
          value={config.parallaxStrength}
          min={0}
          max={80}
          step={2}
          formatValue={(v) => `${v}px`}
          onChange={(v) => onPatch({ parallaxStrength: v })}
        />
        <StudioToggle
          label="Scroll Reveal"
          checked={config.scrollReveal}
          onChange={(v) => onPatch({ scrollReveal: v })}
        />
        <StudioToggle
          label="Floating Tags"
          checked={config.showTags}
          onChange={(v) => onPatch({ showTags: v })}
        />
        <StudioToggle
          label="Corner Marks"
          checked={config.showMarks}
          onChange={(v) => onPatch({ showMarks: v })}
        />
      </StudioSection>

      <StudioSection title="Colors" defaultOpen={false}>
        <StudioColorRow
          label="Stage"
          value={config.backgroundColor}
          onChange={(v) => onPatch({ backgroundColor: v })}
        />
        <StudioColorRow
          label="Grid Lines"
          value={config.gridColor}
          onChange={(v) => onPatch({ gridColor: v })}
        />
        <StudioColorRow
          label="Card"
          value={config.cardColor}
          onChange={(v) => onPatch({ cardColor: v })}
        />
        <StudioColorRow
          label="Ink"
          value={config.inkColor}
          onChange={(v) => onPatch({ inkColor: v })}
        />
      </StudioSection>
    </StudioPanel>
  );
}
