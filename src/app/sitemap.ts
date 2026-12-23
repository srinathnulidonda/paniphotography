// src/app/sitemap.ts
import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";
import { about } from "@/data/about";
import { photos } from "@/data/photos";
import { LAST_UPDATED } from "@/lib/structuredData";

export default function sitemap(): MetadataRoute.Sitemap {
  const images = [
    `${siteConfig.url}${siteConfig.ogImage}`,
    `${siteConfig.url}/images/hero/hero.webp`,
    `${siteConfig.url}${about.image}`,
    ...photos.map((p) => `${siteConfig.url}${p.image.src}`),
  ];

  return [
    {
      url: `${siteConfig.url}/`,
      lastModified: LAST_UPDATED,
      changeFrequency: "monthly",
      priority: 1,
      images,
    },
    {
      url: `${siteConfig.url}/license`,
      lastModified: LAST_UPDATED,
      changeFrequency: "yearly",
      priority: 0.2,
    },
  ];
}