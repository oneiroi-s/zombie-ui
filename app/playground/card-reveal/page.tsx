import type { Metadata } from "next";
import CardRevealPlaygroundClient from "./CardRevealPlaygroundClient";
import { loadCardRevealSource } from "@/lib/load-source";
import { createBreadcrumbJsonLd, createPageMetadata } from "@/lib/seo";

export const metadata: Metadata = createPageMetadata({
  title: "Card Reveal — Interactive Grid & Clip-Path Photo Reveal Component",
  description:
    "Zero-dependency React design-studio reveal card with floating Stoic tags, pointer parallax, 4 corner registration marks, and smooth clip-path photo reveal.",
  path: "/playground/card-reveal",
  keywords: [
    "card reveal animation React",
    "clip-path photo reveal",
    "floating tags parallax",
    "creative agency hero React",
  ],
});

export default function CardRevealPlaygroundPage() {
  const sourceCode = loadCardRevealSource();
  const breadcrumbJsonLd = createBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Card Reveal", path: "/playground/card-reveal" },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <CardRevealPlaygroundClient sourceCode={sourceCode} />
    </>
  );
}
