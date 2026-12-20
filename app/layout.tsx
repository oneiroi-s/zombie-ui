import type { Metadata } from "next";
import { ClickTracker } from "@/components/analytics/ClickTracker";
import { NewsletterPopup } from "@/components/newsletter/NewsletterPopup";
import { BASE_SEO_KEYWORDS, SITE_NAME, SITE_URL } from "@/lib/seo";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_NAME} — Interactive UI for React & Figma Make`,
    template: `%s | ${SITE_NAME}`,
  },
  description:
    "Interactive UI for React & Figma Make built for founders, designers, and engineers. Tune WebGL shaders, buttons, and canvas effects live, then copy React TSX or export HTML specs for Figma Make.",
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
    title: `${SITE_NAME} — Interactive UI for React & Figma Make`,
    description:
      "Interactive UI for React & Figma Make. Customize WebGL silk shaders, paper burn buttons, pixel mosaics, heat distortion, and posters live, then copy TSX or export for Figma Make.",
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
    title: `${SITE_NAME} — Interactive UI for React & Figma Make`,
    description:
      "Interactive UI for React & Figma Make with zero-dependency TypeScript components, live WebGL/SVG playgrounds, and 1-click export.",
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
          "Interactive UI for React & Figma Make—design engineer tools and frontend developer components.",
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
          "Zero-dependency Interactive UI for React & Figma Make built for founders, designers, and engineers—featuring live WebGL shader playgrounds and HTML Markdown templates.",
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

  const rawGtmId = (process.env.NEXT_PUBLIC_GTM_ID || "GTM-KMF3T92W").trim();
  const gtmId = /^GTM-[A-Z0-9]+$/i.test(rawGtmId) ? rawGtmId : null;
  const rawGaId = (process.env.NEXT_PUBLIC_GA_ID || "G-91BY2Q8XV4").trim();
  const gaId = /^G-[A-Z0-9]+$/i.test(rawGaId) ? rawGaId : null;

  return (
    <html lang="en">
      <head>
        {gtmId && (
          <script
            async
            src={`https://www.googletagmanager.com/gtm.js?id=${gtmId}`}
          />
        )}
        {gaId && (
          <script
            async
            src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`}
          />
        )}
        {(gtmId || gaId) && (
          <script
            dangerouslySetInnerHTML={{
              __html: `window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());${gaId ? `\ngtag('config', '${gaId}');` : ""}`,
            }}
          />
        )}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600;700&display=swap"
        />
        <link
          rel="stylesheet"
          href="https://api.fontshare.com/v2/css?f[]=satoshi@400,500,700&display=swap"
        />
      </head>
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <ClickTracker />
        <NewsletterPopup />
        {children}
      </body>
    </html>
  );
}
