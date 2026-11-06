// data/constant.ts
import type { NavLink } from "./types";

export const SITE = {
    name: "Charkrapani",
    title: "Pani Photography – Portrait & Travel Photographer",
    description:
        "Portrait and travel photographer. Natural, honest photos of people and places, and the edits that bring them to life.",
    url: "https://paniphotography.vercel.app",
    locale: "en_IN",
    keywords: [
        "portrait photographer",
        "travel photographer",
        "photography portfolio",
        "photo editing",
    ],
    status: "Portrait · Travel",
    headline: "Portrait and travel photography",
    intro:
        "Natural, honest photos of people and places, and the edits that bring them to life.",
};

export const CONTACT = {
    whatsapp: "916300871667",
    email: "chakrapanireddy180@gmail.com",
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

export const HERO_ROTATE_MS = 5000;