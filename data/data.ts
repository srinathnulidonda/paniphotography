// data/data.ts
import aboutPhoto from "@/assets/images/about.jpg";
import charminarLandscape from "@/assets/images/charminar-landscape.jpg";
import charminar from "@/assets/images/charminar.jpg";
import colorStreetPhotography from "@/assets/images/color-street-photography-16.jpg";
import girl from "@/assets/images/girl.jpg";
import roads from "@/assets/images/roads.jpg";
import streetMen from "@/assets/images/street-men.jpg";
import street from "@/assets/images/street.jpg";
import sunlight from "@/assets/images/sunlight.jpg";
import cafe from "@/assets/images/cafe.jpeg";
import earrings from "@/assets/images/earring.jpeg";
import flowers from "@/assets/images/flowers.jpeg";

import charminarAfter from "@/assets/images/edits/charminar-after.jpg";
import charminarBefore from "@/assets/images/edits/charminar-before.jpg";

import { SITE } from "./constant";
import type { Edit, Photo } from "./types";

// NOTE: alt texts below are written from the titles only. Please review them
// against the actual photos and make them more specific where you can.
export const PHOTOS: Photo[] = [
    { id: "charminar-landscape", category: "Travel", title: "Charminar landscape", alt: "Charminar in Hyderabad in a wide landscape frame", src: charminarLandscape },
    { id: "charminar", category: "Travel", title: "Charminar", alt: "Charminar in Hyderabad", src: charminar },
    { id: "color-street-photography", category: "Travel", title: "City colours", alt: "Colourful street scene in the city", src: colorStreetPhotography },
    { id: "girl", category: "Portrait", title: "Portrait", alt: "Portrait photograph", src: girl },
    { id: "roads", category: "Travel", title: "Open roads", alt: "Open road stretching into the distance", src: roads },
    { id: "street-men", category: "Portrait", title: "Candid portrait", alt: "Candid street portrait", src: streetMen },
    { id: "street", category: "Travel", title: "Urban streets", alt: "Urban street scene", src: street },
    { id: "sunlight", category: "Portrait", title: "Natural light", alt: "Portrait in soft natural light", src: sunlight },
    { id: "cafe", category: "Travel", title: "Cafe", alt: "Cafe scene", src: cafe },
    { id: "earrings", category: "Portrait", title: "Earrings", alt: "Close-up portrait showing earrings", src: earrings },
    { id: "flowers", category: "Portrait", title: "Nature", alt: "Flowers in natural light", src: flowers },
];

export const HERO_PHOTO_IDS: string[] = [
    "charminar-landscape",
    "girl",
    "color-street-photography",
    "sunlight",
];

export const EDITS: Edit[] = [
    { id: "charminar", title: "Charminar", category: "Travel", before: charminarBefore, after: charminarAfter },
];

export const ABOUT = {
    heading: `Hi, I’m ${SITE.name}`,
    body: "I’m a portrait and travel photographer based in Hyderabad. I love capturing real moments, people and places in a natural way.",
    facts: ["Portraits", "Travel", "Hyderabad and beyond"],
    photo: {
        src: aboutPhoto,
        alt: "Photographer portrait",
    },
};
