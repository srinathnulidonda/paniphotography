// src/lib/structuredData.ts
import { CONTACT, LOCATION, SERVICES, siteConfig } from "@/config/site";
import { about } from "@/data/about";
import { photos } from "@/data/photos";
import { instagramHref } from "@/lib/contact";

const home = `${siteConfig.url}/`;
const abs = (path: string) => `${siteConfig.url}${path}`;
const idOf = (hash: string) => `${home}#${hash}`;
const ref = (hash: string) => ({ "@id": idOf(hash) });
const mimeOf = (src: string) =>
    src.endsWith(".png") ? "image/png" : src.endsWith(".webp") ? "image/webp" : "image/jpeg";

export function buildJsonLd(): string {
    const now = new Date();
    const credit = `© ${now.getFullYear()} ${siteConfig.name}`;

    const graph = {
        "@context": "https://schema.org",
        "@graph": [
            {
                "@type": "WebSite",
                "@id": idOf("website"),
                url: home,
                name: siteConfig.name,
                description: siteConfig.description,
                inLanguage: "en-IN",
                publisher: ref("business"),
            },
            {
                "@type": "WebPage",
                "@id": idOf("webpage"),
                url: home,
                name: siteConfig.title,
                description: siteConfig.description,
                inLanguage: "en-IN",
                dateModified: now.toISOString(),
                isPartOf: ref("website"),
                about: ref("business"),
                primaryImageOfPage: ref("primaryimage"),
                hasPart: ref("gallery"),
            },
            {
                "@type": "ImageObject",
                "@id": idOf("primaryimage"),
                url: abs(siteConfig.ogImage),
                contentUrl: abs(siteConfig.ogImage),
                width: siteConfig.ogImageSize.width,
                height: siteConfig.ogImageSize.height,
                encodingFormat: mimeOf(siteConfig.ogImage),
                caption: `${siteConfig.name} – ${siteConfig.headline}`,
            },
            {
                "@type": "Person",
                "@id": idOf("person"),
                name: siteConfig.author,
                jobTitle: "Photographer",
                url: home,
                image: abs(about.image),
                description: about.lead,
                worksFor: ref("business"),
                homeLocation: { "@type": "City", name: LOCATION.locality },
                knowsAbout: SERVICES,
                sameAs: [instagramHref()],
            },
            {
                "@type": "ProfessionalService",
                "@id": idOf("business"),
                name: siteConfig.name,
                url: home,
                slogan: siteConfig.tagline,
                image: abs(siteConfig.ogImage),
                logo: {
                    "@type": "ImageObject",
                    url: abs("/branding/logo.png"),
                    contentUrl: abs("/branding/logo.png"),
                },
                description: siteConfig.description,
                email: CONTACT.email,
                founder: ref("person"),
                address: {
                    "@type": "PostalAddress",
                    addressLocality: LOCATION.locality,
                    addressRegion: LOCATION.region,
                    addressCountry: LOCATION.country,
                },
                areaServed: { "@type": "City", name: LOCATION.locality },
                contactPoint: {
                    "@type": "ContactPoint",
                    contactType: "bookings",
                    email: CONTACT.email,
                    availableLanguage: "English",
                },
                hasOfferCatalog: {
                    "@type": "OfferCatalog",
                    name: "Photography services",
                    itemListElement: SERVICES.map((service) => ({
                        "@type": "Offer",
                        itemOffered: {
                            "@type": "Service",
                            name: service,
                            areaServed: { "@type": "City", name: LOCATION.locality },
                            provider: ref("business"),
                        },
                    })),
                },
                sameAs: [instagramHref()],
            },
            {
                "@type": "ImageGallery",
                "@id": idOf("gallery"),
                name: `${siteConfig.name} portfolio`,
                url: `${home}#portfolio`,
                about: ref("business"),
                creator: ref("person"),
                image: photos.map((p, i) => ({
                    "@type": "ImageObject",
                    "@id": idOf(`photo-${i + 1}`),
                    name: p.title,
                    caption: p.alt,
                    description: p.alt,
                    url: abs(p.image.src),
                    contentUrl: abs(p.image.src),
                    encodingFormat: mimeOf(p.image.src),
                    width: p.image.width,
                    height: p.image.height,
                    creator: ref("person"),
                    creditText: siteConfig.name,
                    copyrightNotice: credit,
                    copyrightHolder: ref("business"),
                    acquireLicensePage: `${home}#contact`,
                })),
            },
        ],
    };

    return JSON.stringify(graph).replace(/</g, "\\u003c");
}