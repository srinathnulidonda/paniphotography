// src/app/manifest.ts
import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";

export default function manifest(): MetadataRoute.Manifest {
    return {
        id: "/",
        name: siteConfig.name,
        short_name: siteConfig.name,
        description: siteConfig.description,
        start_url: "/",
        scope: "/",
        display: "standalone",
        background_color: siteConfig.themeColor.dark,
        theme_color: siteConfig.themeColor.dark,
        lang: "en-IN",
        categories: ["photography", "portfolio"],
        icons: [
            { src: "/branding/favicon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
            { src: "/branding/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
            { src: "/branding/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
            { src: "/branding/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
        ],
    };
}