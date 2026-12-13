import type { Metadata } from "next";
import Script from "next/script";
import { ClickTracker } from "@/components/analytics/ClickTracker";
import { BASE_SEO_KEYWORDS, SITE_NAME, SITE_URL } from "@/lib/seo";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_NAME} — Interactive React Shaders, Buttons & Figma UI Kit`,
    template: `%s | ${SITE_NAME}`,
  },
  description:
    "Interactive React, WebGL, and Figma Make UI components built for founders, designers, and engineers. Tune shaders and buttons live, then copy React TSX or export straight to Figma.",
  keywords: BASE_SEO_KEYWORDS,
  authors: [{ name: "Vaishnav" }],
  creator: "Vaishnav",
  publisher: SITE_NAME,
  applicationName: SITE_NAME,
  category: "Developer Tools",
  icons: {
    icon: "/logo.jpg",
    apple: "/logo.jpg",
  },
  alternates: {
    canonical: SITE_URL,
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: SITE_URL,
    siteName: SITE_NAME,
    title: `${SITE_NAME} — Figma to React & Design Engineer UI Components`,
    description:
      "Frontend developer components and UI components for Figma. Customize WebGL silk shaders, paper burn buttons, pixel mosaics, heat distortion, and posters live, then export to React or Figma.",
    images: [
      {
        url: `${SITE_URL}/logo.jpg`,
        width: 1024,
        height: 1024,
        alt: `${SITE_NAME} logo`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE_NAME} — Figma to React & Design Engineer UI Components`,
    description:
      "Design engineer tools with zero-dependency React + TypeScript components, live WebGL/SVG playgrounds, and 1-click Figma export.",
    images: [`${SITE_URL}/logo.jpg`],
  },
  robots: {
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

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        name: SITE_NAME,
        url: SITE_URL,
        description:
          "Design engineer tools and frontend developer components for Figma to React workflows.",
      },
      {
        "@type": "SoftwareApplication",
        name: SITE_NAME,
        applicationCategory: "DeveloperApplication",
        operatingSystem: "Web",
        url: SITE_URL,
        image: `${SITE_URL}/logo.jpg`,
        keywords: BASE_SEO_KEYWORDS.join(", "),
        description:
          "Zero-dependency React and TypeScript component library for founders, designers, and engineers—featuring interactive WebGL shader playgrounds, Figma exports, and Figma Make HTML templates.",
        audience: {
          "@type": "Audience",
          audienceType: "Startup Founders, Product Designers, Design Engineers, Frontend Developers",
        },
        featureList: [
          "Figma to React copy-paste TypeScript components",
          "Editable SVG and PNG UI components for Figma",
          "Compact HTML Markdown export for Figma Make",
          "Real-time WebGL1 fragment shader playgrounds",
        ],
        sameAs: ["https://github.com/oneiroi-s/zombie-ui"],
        offers: {
          "@type": "Offer",
          price: "0",
          priceCurrency: "USD",
        },
      },
    ],
  };

  const rawGtmId = (process.env.NEXT_PUBLIC_GTM_ID || "").trim();
  const gtmId = /^GTM-[A-Z0-9]+$/i.test(rawGtmId) ? rawGtmId : null;
  const rawGaId = (process.env.NEXT_PUBLIC_GA_ID || "").trim();
  const gaId = /^G-[A-Z0-9]+$/i.test(rawGaId) ? rawGaId : null;

  return (
    <html lang="en">
      <body>
        {gtmId && (
          <Script
            src={`https://www.googletagmanager.com/gtm.js?id=${gtmId}`}
            strategy="afterInteractive"
          />
        )}
        {gaId && (
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`}
            strategy="afterInteractive"
          />
        )}
        {(gtmId || gaId) && (
          <Script id="gtag-init" strategy="afterInteractive">
            {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());${gaId ? `\ngtag('config', '${gaId}');` : ""}`}
          </Script>
        )}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <ClickTracker />
        {children}
      </body>
    </html>
  );
}
