// src/app/sitemap.ts
import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";
import { about } from "@/data/about";
import { photos } from "@/data/photos";

export default function sitemap(): MetadataRoute.Sitemap {
  const images = [
    `${siteConfig.url}/images/hero/hero.webp`,
    `${siteConfig.url}${about.image}`,
    ...photos.map((p) => `${siteConfig.url}${p.image.src}`),
  ];
  return [
    {
      url: `${siteConfig.url}/`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 1,
      images,
    },
  ];
}