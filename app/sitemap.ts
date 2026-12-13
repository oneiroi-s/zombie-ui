import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  const routes = [
    { path: "", priority: 1.0, changeFrequency: "weekly" as const },
    { path: "/introduction", priority: 0.9, changeFrequency: "weekly" as const },
    { path: "/docs", priority: 0.9, changeFrequency: "weekly" as const },
    { path: "/docs/react", priority: 0.9, changeFrequency: "weekly" as const },
    { path: "/docs/figma-make", priority: 0.9, changeFrequency: "weekly" as const },
    {
      path: "/playground/card-reveal",
      priority: 0.9,
      changeFrequency: "weekly" as const,
    },
    {
      path: "/playground/silk-designs-card",
      priority: 0.9,
      changeFrequency: "weekly" as const,
    },
    {
      path: "/playground/growth-poster",
      priority: 0.9,
      changeFrequency: "weekly" as const,
    },
    {
      path: "/playground/paper-burn",
      priority: 0.9,
      changeFrequency: "weekly" as const,
    },
    {
      path: "/playground/pixel-prompt-button",
      priority: 0.9,
      changeFrequency: "weekly" as const,
    },
    {
      path: "/playground/heat-distortion",
      priority: 0.9,
      changeFrequency: "weekly" as const,
    },
  ];

  const lastModified = new Date();

  return routes.map((route) => ({
    url: `${SITE_URL}${route.path}`,
    lastModified,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));
}
