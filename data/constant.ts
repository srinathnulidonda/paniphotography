// data/constant.ts
import type { Category, NavLink } from "./types";

export const SITE = {
    name: "Charkrapani",
    title: "Pani Photography – Portrait & Travel Photographer, Hyderabad",
    description:
        "Portrait and travel photographer based in Hyderabad. Natural, honest photos of people and places, and the edits that bring them to life.",
    url: "https://paniphotography.vercel.app",
    locale: "en_IN",
    keywords: [
        "portrait photographer Hyderabad",
        "travel photographer",
        "photography portfolio",
        "photo editing",
    ],
    status: "Portrait · Travel · Hyderabad",
    headline: "Portrait and travel photography in Hyderabad",
    intro:
        "Natural, honest photos of people and places, and the edits that bring them to life.",
};

export const CONTACT = {
    // wa.me needs the country code (91 for India), digits only: no "+", spaces or leading 0.
    whatsapp: "916300871667",
    email: "reddychakrapani180@gmail.com",
    instagram: "https://instagram.com/panii_.07",
    instagramHandle: "@panii_.07",
    greeting: "Hi, I saw your portfolio.",
};

export const NAV_LINKS: NavLink[] = [
    { label: "Portfolio", href: "#work" },
    { label: "Edits", href: "#edits" },
    { label: "About", href: "#about" },
    { label: "Contact", href: "#contact", cta: true },
];

export const CATEGORIES: { value: "All" | Category; label: string }[] = [
    { value: "All", label: "All" },
    { value: "Portrait", label: "Portraits" },
    { value: "Travel", label: "Travel" },
];

export const HERO_ROTATE_MS = 5000;
