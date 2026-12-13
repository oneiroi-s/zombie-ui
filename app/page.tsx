import type { Metadata } from "next";
import { CatalogClient } from "@/components/catalog/CatalogClient";
import { createPageMetadata, SITE_NAME, SITE_URL } from "@/lib/seo";

export const metadata: Metadata = createPageMetadata({
  title: "Interactive UI for React & Figma Make",
  description:
    "Zombie UI helps founders, designers, and engineers build interactive UI for React & Figma Make—tune WebGL silk shaders, posters, and animated buttons live, then copy React TSX or HTML specs.",
  path: "/",
  keywords: [
    "ui components for founders",
    "startup ui kit",
    "product designer tools",
    "html to figma make",
    "html to figma",
    "shadcn to figma make",
    "shadcn to figma",
    "figma to react",
    "ui components for figma",
    "frontend developer components",
    "design engineer tools",
  ],
});

export default function HomePage() {
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: [
      {
        "@type": "Question",
        name: "Who is Zombie UI built for?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Zombie UI is built for startup founders shipping high-craft MVPs, product designers prototyping in Figma and Figma Make, and frontend or design engineers copying zero-dependency React TSX into Next.js and shadcn/ui apps.",
        },
      },
      {
        "@type": "Question",
        name: "How does Zombie UI support shadcn to Figma Make and Figma to React workflows?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Every Zombie UI component drops cleanly into shadcn/ui and Next.js React apps as zero-dependency TSX, and includes a 1-click Copy for Figma Make action that outputs a compact standalone HTML Markdown (.md) file for shadcn to Figma Make prototyping.",
        },
      },
      {
        "@type": "Question",
        name: "Can I paste Zombie UI components into a Figma design system?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Yes. Vector components like Silk Designs Card and Pixel Prompt Button include Copy SVG for Figma to paste editable vector layers, while shader and canvas components like Paper Burn, Heat Distortion, and Growth Poster support 1-click PNG clipboard export for Figma.",
        },
      },
      {
        "@type": "Question",
        name: "Do Zombie UI frontend developer components require extra npm dependencies?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "No. Each component in Zombie UI is built with native React, TypeScript, WebGL1, 2D Canvas, or inline SVG with zero external animation or styling dependencies.",
        },
      },
    ],
  };

  const itemListJsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: `${SITE_NAME} Components`,
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Silk Designs Card",
        url: `${SITE_URL}/playground/silk-designs-card`,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Growth Poster",
        url: `${SITE_URL}/playground/growth-poster`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: "Paper Burn Button",
        url: `${SITE_URL}/playground/paper-burn`,
      },
      {
        "@type": "ListItem",
        position: 4,
        name: "Pixel Prompt Button",
        url: `${SITE_URL}/playground/pixel-prompt-button`,
      },
      {
        "@type": "ListItem",
        position: 5,
        name: "Heat Distortion Studio",
        url: `${SITE_URL}/playground/heat-distortion`,
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListJsonLd) }}
      />
      <CatalogClient />
    </>
  );
}
