// src/lib/structuredData.ts
import { CONTACT, LOCATION, SERVICES, siteConfig } from "@/config/site";
import { about } from "@/data/about";
import { photos } from "@/data/photos";
import { instagramHref } from "@/lib/contact";

export const LAST_UPDATED = "2026-12-23";

const home = `${siteConfig.url}/`;
const abs = (path: string) => `${siteConfig.url}${path}`;
const idOf = (hash: string) => `${home}#${hash}`;
const ref = (hash: string) => ({ "@id": idOf(hash) });
const mimeOf = (src: string) =>
    src.endsWith(".png") ? "image/png" : src.endsWith(".webp") ? "image/webp" : "image/jpeg";

const alternateNames = ["PaniPhotography", new URL(home).hostname];
const telephone = `+${CONTACT.whatsapp}`;
const licensePage = abs("/license");

const city = {
    "@type": "City",
    name: LOCATION.locality,
    containedInPlace: { "@type": "State", name: LOCATION.region },
};

export function buildJsonLd(): string {
    const year = new Date(LAST_UPDATED).getFullYear();
    const credit = `© ${year} ${siteConfig.name}`;

    const graph = {
        "@context": "https://schema.org",
        "@graph": [
            {
                "@type": "WebSite",
                "@id": idOf("website"),
                url: home,
                name: siteConfig.name,
                alternateName: alternateNames,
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
                dateModified: LAST_UPDATED,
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
                representativeOfPage: true,
            },
            {
                "@type": "Person",
                "@id": idOf("person"),
                name: siteConfig.author,
                jobTitle: "Photographer",
                url: home,
                image: abs(about.image),
                description: about.body,
                worksFor: ref("business"),
                homeLocation: city,
                knowsAbout: SERVICES,
                sameAs: [instagramHref()],
            },
            {
                "@type": "ProfessionalService",
                "@id": idOf("business"),
                name: siteConfig.name,
                alternateName: alternateNames,
                url: home,
                slogan: siteConfig.tagline,
                image: [abs(siteConfig.ogImage), abs(about.image)],
                logo: {
                    "@type": "ImageObject",
                    url: abs("/branding/logo.png"),
                    contentUrl: abs("/branding/logo.png"),
                },
                description: siteConfig.description,
                email: CONTACT.email,
                telephone,
                founder: ref("person"),
                knowsAbout: SERVICES,
                address: {
                    "@type": "PostalAddress",
                    addressLocality: LOCATION.locality,
                    addressRegion: LOCATION.region,
                    addressCountry: LOCATION.country,
                },
                areaServed: city,
                contactPoint: {
                    "@type": "ContactPoint",
                    contactType: "bookings",
                    email: CONTACT.email,
                    telephone,
                    availableLanguage: "English",
                },
                hasOfferCatalog: {
                    "@type": "OfferCatalog",
                    name: "Photography services",
                    itemListElement: SERVICES.map((service) => ({
                        "@type": "Offer",
                        itemOffered: {
                            "@type": "Service",
                            name: `${service} in ${LOCATION.locality}`,
                            serviceType: service,
                            description: about.pillars.find((p) => service.startsWith(p.title))?.text,
                            areaServed: city,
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
                inLanguage: "en-IN",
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
                    contentLocation: city,
                    creator: ref("person"),
                    creditText: siteConfig.name,
                    copyrightNotice: credit,
                    copyrightHolder: ref("business"),
                    license: licensePage,
                    acquireLicensePage: licensePage,
                })),
            },
        ],
    };

    return JSON.stringify(graph).replace(/</g, "\\u003c");
}