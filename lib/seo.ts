import type { Metadata } from "next";

export const SITE_NAME = "Zombie UI";
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://zombieui.xyz"
).replace(/\/$/, "");

export const BASE_SEO_KEYWORDS: string[] = [
  "Zombie UI",
  "ZombieUI",
  "html to figma make",
  "html to figma",
  "shadcn to figma make",
  "shadcn to figma",
  "shadcn ui components",
  "figma to react",
  "figma design system",
  "ui components for figma",
  "frontend developer components",
  "design engineer tools",
  "ui components for founders",
  "startup ui kit",
  "mvp ui components",
  "product designer tools",
  "react components for designers",
  "saas landing page components",
  "rapid prototyping ui",
  "React component library",
  "interactive UI components",
  "WebGL shaders React",
  "SVG animation components",
  "Figma Make components",
  "copy paste React components",
  "Next.js UI components", 
  "TypeScript UI kit",
];

export function createBreadcrumbJsonLd(
  items: Array<{ name: string; path: string }>
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: `${SITE_URL}${item.path === "/" ? "" : item.path}`,
    })),
  };
}

export function createPageMetadata({
  title,
  description,
  path,
  keywords = [],
  noIndex = false,
}: {
  title: string;
  description: string;
  path: string;
  keywords?: string[];
  noIndex?: boolean;
}): Metadata {
  const canonicalUrl = `${SITE_URL}${path === "/" ? "" : path}`;
  const mergedKeywords = Array.from(new Set([...keywords, ...BASE_SEO_KEYWORDS]));

  return {
    title,
    description,
    keywords: mergedKeywords,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      title: `${title} | ${SITE_NAME}`,
      description,
      url: canonicalUrl,
      images: [
        {
          url: `${SITE_URL}/logo.jpg`,
          width: 1024,
          height: 1024,
          alt: `${SITE_NAME} — Interactive UI for React & Figma Make`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | ${SITE_NAME}`,
      description,
      images: [`${SITE_URL}/logo.jpg`],
    },
    robots: noIndex
      ? { index: false, follow: false }
      : {
          index: true,
          follow: true,
          googleBot: {
            index: true,
            follow: true,
            "max-snippet": -1,
            "max-image-preview": "large",
            "max-video-preview": -1,
          },
        },
  };
}
