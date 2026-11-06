//app/sitemap.ts
import type { MetadataRoute } from "next";
import { SITE } from "@/data/constant";

export default function sitemap(): MetadataRoute.Sitemap {
    return [{ url: SITE.url, changeFrequency: "monthly", priority: 1 }];
}
