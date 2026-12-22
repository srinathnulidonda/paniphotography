// src/config/site.ts
export const LOCATION = {
  locality: "Hyderabad",
  region: "Telangana",
  regionCode: "IN-TG",
  country: "IN",
};

const resolveSiteUrl = (): string => {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL;
  if (explicit) return explicit;
  const production = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (production) return `https://${production}`;
  return "https://paniphotography.vercel.app";
};

export const siteConfig = {
  name: "Pani Photography",
  author: "Chakrapani",
  title: "Pani Photography | Hyderabad Portrait & Fashion Photographer",
  headline: "Portrait, fashion and architecture photographer in Hyderabad",
  tagline: "Storytelling. Real Emotions.",
  description:
    "Pani Photography is a Hyderabad photographer for portrait, fashion and architecture. Browse the portfolio, see recent work and book a shoot.",
  url: resolveSiteUrl().replace(/\/$/, ""),
  ogImage: "/images/og-image.jpg",
  ogImageSize: { width: 1200, height: 630 },
  keywords: [
    "Pani Photography",
    "photographer in Hyderabad",
    "portrait photographer Hyderabad",
    "fashion photographer Hyderabad",
    "architecture photography Hyderabad",
    "Telangana photographer",
    "book a photoshoot Hyderabad",
    "Chakrapani photographer",
  ],
  themeColor: { light: "#f4f4f1", dark: "#000000" },
};

export const SERVICES = [
  "Portrait photography",
  "Fashion photography",
  "Architecture photography",
];

export const navLinks = [
  { label: "Highlights", href: "#work" },
  { label: "Portfolio", href: "#portfolio" },
  { label: "About", href: "#about" },
  { label: "Contact", href: "#contact" },
];

export const CONTACT = {
  email: "chakrapanireddy180@gmail.com",
  instagram: "pani_photography_",
  whatsapp: "916300871667",
  city: `${LOCATION.locality}, ${LOCATION.region}`,
};

export const shootTypes = ["Portrait", "Event", "Product", "Something else"];

export const THEME_KEY = "pani-theme";