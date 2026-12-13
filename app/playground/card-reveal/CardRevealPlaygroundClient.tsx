"use client";

import * as React from "react";
import {
  buildCardRevealUsageSnippet,
  CardReveal,
  DEFAULT_CARD_REVEAL_CONFIG,
  type CardRevealConfig,
  type CardRevealHandle,
} from "@/components/ui/card-reveal";
import {
  CARD_REVEAL_PRESETS,
  CardRevealControlPanel,
} from "@/components/studio/CardRevealControlPanel";
import {
  getStageButtonStyle,
  PlaygroundWorkspace,
} from "@/components/studio/PlaygroundWorkspace";
import { StudioHeaderButton } from "@/components/studio/StudioHeader";
import {
  buildFigmaMakeMarkdown,
  copyTextToClipboard,
} from "@/lib/figma-export";

export default function CardRevealPlaygroundClient({
  sourceCode,
}: {
  sourceCode: string;
}) {
  const [config, setConfig] = React.useState<CardRevealConfig>(
    DEFAULT_CARD_REVEAL_CONFIG
  );
  const [activePresetId, setActivePresetId] = React.useState("Stoic-grid");
  const [customImageUrl, setCustomImageUrl] = React.useState<string | null>(null);
  const [imageFileName, setImageFileName] = React.useState<string | null>(null);
  const [statusMsg, setStatusMsg] = React.useState<string | null>(null);

  const cardRef = React.useRef<CardRevealHandle | null>(null);
  const objectUrlRef = React.useRef<string | null>(null);
  const statusTimer = React.useRef<number | null>(null);

  const patch = React.useCallback((partial: Partial<CardRevealConfig>) => {
    setActivePresetId("");
    setConfig((prev) => ({ ...prev, ...partial }));
    if (typeof partial.revealProgress === "number") {
      cardRef.current?.scrollToProgress(partial.revealProgress);
    }
  }, []);

  const flashStatus = React.useCallback((msg: string) => {
    setStatusMsg(msg);
    if (statusTimer.current) window.clearTimeout(statusTimer.current);
    statusTimer.current = window.setTimeout(() => setStatusMsg(null), 2400);
  }, []);

  React.useEffect(() => {
    return () => {
      if (statusTimer.current) window.clearTimeout(statusTimer.current);
      if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
    };
  }, []);

  const handleImageFileSelect = React.useCallback((file: File) => {
    if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
    const url = URL.createObjectURL(file);
    objectUrlRef.current = url;
    setCustomImageUrl(url);
    setImageFileName(file.name);
  }, []);

  const handleClearImage = React.useCallback(() => {
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }
    setCustomImageUrl(null);
    setImageFileName(null);
  }, []);

  const applyPreset = (id: string) => {
    const preset = CARD_REVEAL_PRESETS.find((p) => p.id === id);
    if (!preset) return;
    setConfig((prev) => ({ ...prev, ...preset.config }));
    setActivePresetId(id);
  };

  const resetAll = React.useCallback(() => {
    handleClearImage();
    setConfig(DEFAULT_CARD_REVEAL_CONFIG);
    setActivePresetId("Stoic-grid");
    cardRef.current?.scrollToProgress(0);
    flashStatus("Reset to defaults");
  }, [flashStatus, handleClearImage]);

  const usageSnippet = React.useMemo(
    () => buildCardRevealUsageSnippet(config),
    [config]
  );

  const handleCopyJsx = async () => {
    const ok = await copyTextToClipboard(usageSnippet);
    flashStatus(ok ? "Copied JSX usage snippet" : "Clipboard blocked");
  };

  const handleCopyTsx = async () => {
    const ok = await copyTextToClipboard(sourceCode);
    flashStatus(ok ? "Copied card-reveal.tsx!" : "Clipboard blocked");
  };

  const handleCopyFigmaMake = async () => {
    const md = buildFigmaMakeMarkdown({
      componentId: "card-reveal",
      componentName: "CardReveal",
      usageSnippet,
    });
    const ok = await copyTextToClipboard(md);
    flashStatus(ok ? "Copied HTML .md for Figma Make" : "Clipboard blocked");
  };

  return (
    <PlaygroundWorkspace
      activeHref="/playground/card-reveal"
      presets={CARD_REVEAL_PRESETS}
      activePresetId={activePresetId}
      onSelectPreset={applyPreset}
      statusMsg={statusMsg}
      usageSnippet={usageSnippet}
      sourceCode={sourceCode}
      onCopyJsx={handleCopyJsx}
      onCopyTsx={handleCopyTsx}
      onResetAll={resetAll}
      headerActions={
        <>
          <StudioHeaderButton onClick={handleCopyTsx}>
            Copy TSX
          </StudioHeaderButton>
          <StudioHeaderButton onClick={handleCopyFigmaMake} active>
            Copy for Figma Make
          </StudioHeaderButton>
        </>
      }
      stageContent={
        <div
          style={{
            width: "100%",
            borderRadius: 10,
            overflow: "hidden",
            border: "1px solid #24242b",
          }}
        >
          <CardReveal
            ref={cardRef}
            {...config}
            imageSrc={customImageUrl ?? "/card-reveal-statue.jpg"}
            height={480}
            onProgressChange={(p) =>
              setConfig((prev) =>
                Math.abs(prev.revealProgress - p) > 0.01
                  ? { ...prev, revealProgress: p }
                  : prev
              )
            }
          />
        </div>
      }
      stageActions={(backdrop) => (
        <>
          <button
            type="button"
            style={getStageButtonStyle(backdrop, config.revealProgress > 0.5)}
            onClick={() =>
              patch({ revealProgress: config.revealProgress > 0.5 ? 0 : 1 })
            }
          >
            {config.revealProgress > 0.5 ? "Collapse Card" : "Trigger Reveal"}
          </button>
          <button
            type="button"
            style={getStageButtonStyle(backdrop, false)}
            onClick={resetAll}
          >
            Reset
          </button>
        </>
      )}
      stageNote="Scroll inside the stage (or click the card) to scrub the reveal — move pointer to steer Stoic tag parallax"
      panel={
        <CardRevealControlPanel
          config={config}
          onPatch={patch}
          onResetAll={resetAll}
          onImageFileSelect={handleImageFileSelect}
          onClearImage={handleClearImage}
          imageFileName={imageFileName}
          width={320}
        />
      }
    />
  );
}
