// src/config/site.ts
export const LOCATION = {
  locality: "Hyderabad",
  region: "Telangana",
  regionCode: "IN-TG",
  country: "IN",
};

export const SITE_URL = "https://paniphotography.vercel.app";
export const HOME_URL = `${SITE_URL}/`;

export const siteConfig = {
  name: "Pani Photography",
  author: "Chakrapani",
  title: "Pani Photography | Hyderabad Portrait & Fashion Photographer",
  headline: "Portrait, fashion and architecture photographer in Hyderabad",
  tagline: "Storytelling. Real Emotions.",
  description:
    "Pani Photography by Chakrapani: portrait, fashion and architecture photography in Hyderabad, plus small events and product shoots. See the work and book.",
  url: SITE_URL,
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
  "Event photography",
  "Product photography",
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

export const shootTypes = ["Portrait", "Fashion", "Architecture", "Event", "Product", "Something else"];

export const THEME_KEY = "pani-theme";