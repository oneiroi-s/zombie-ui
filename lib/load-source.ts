import fs from "fs";
import path from "path";
import { GENERATED_COMPONENT_SOURCES } from "@/lib/generated-sources";

function loadComponentSource(relPath: string): string {
  try {
    const file = path.join(process.cwd(), "components", "ui", relPath);
    if (fs.existsSync(file)) {
      return fs.readFileSync(file, "utf8");
    }
  } catch {
    // Edge / serverless runtimes without filesystem fall back to bundled sources
  }

  if (GENERATED_COMPONENT_SOURCES[relPath]) {
    return GENERATED_COMPONENT_SOURCES[relPath];
  }

  return `// Could not locate components/ui/${relPath}`;
}

/**
 * Load the self-contained PixelPromptButton TSX source for showcase/playground code tabs.
 */
export function loadPixelButtonSource(): string {
  return loadComponentSource("pixel-prompt-button.tsx");
}

/**
 * Load the self-contained HeatDistortion TSX source for studio code export.
 */
export function loadHeatDistortionSource(): string {
  return loadComponentSource("heat-distortion.tsx");
}

/**
 * Load the self-contained PaperBurn TSX source for studio code export.
 */
export function loadPaperBurnSource(): string {
  return loadComponentSource("paper-burn.tsx");
}

/**
 * Load the self-contained SilkDesignsCard TSX source for studio code export.
 */
export function loadSilkDesignsCardSource(): string {
  return loadComponentSource("silk-designs-card.tsx");
}

/**
 * Load the self-contained GrowthPoster TSX source for studio code export.
 */
export function loadGrowthPosterSource(): string {
  return loadComponentSource("growth-poster.tsx");
}

/**
 * Load the self-contained CardReveal TSX source for studio code export.
 */
export function loadCardRevealSource(): string {
  return loadComponentSource("card-reveal.tsx");
}
