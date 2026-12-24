// src/app/sitemap.ts
import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";
import { about } from "@/data/about";
import { photos } from "@/data/photos";
import { LAST_UPDATED } from "@/lib/structuredData";

export default function sitemap(): MetadataRoute.Sitemap {
  const images = [
    ...new Set(
      ["/images/hero/hero.webp", about.image, ...photos.map((p) => p.image.src)].map(
        (src) => `${siteConfig.url}${src}`,
      ),
    ),
  ];

  return [
    { url: `${siteConfig.url}/`, lastModified: LAST_UPDATED, images },
    { url: `${siteConfig.url}/license`, lastModified: LAST_UPDATED },
  ];
}