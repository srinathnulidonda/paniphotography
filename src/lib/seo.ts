// src/lib/seo.ts
import type { Metadata } from "next";
import { siteConfig } from "@/config/site";

interface PageSeo {
    title: string;
    description: string;
    path: string;
}

export function pageMetadata({ title, description, path }: PageSeo): Metadata {
    const full = `${title} | ${siteConfig.name}`;
    const alt = `${siteConfig.name} – ${siteConfig.headline}`;
    return {
        title,
        description,
        alternates: { canonical: path },
        openGraph: {
            title: full,
            description,
            url: path,
            siteName: siteConfig.name,
            locale: "en_IN",
            type: "website",
            images: [
                {
                    url: siteConfig.ogImage,
                    width: siteConfig.ogImageSize.width,
                    height: siteConfig.ogImageSize.height,
                    type: "image/jpeg",
                    alt,
                },
            ],
        },
        twitter: {
            card: "summary_large_image",
            title: full,
            description,
            images: [{ url: siteConfig.ogImage, alt }],
        },
    };
}