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

export const PHOTOS: Photo[] = [
    { id: "charminar-landscape", title: "Charminar landscape", alt: "Charminar in Hyderabad in a wide landscape frame", src: charminarLandscape },
    { id: "charminar", title: "Charminar", alt: "Charminar in Hyderabad", src: charminar },
    { id: "color-street-photography", title: "City colours", alt: "Colourful street scene in the city", src: colorStreetPhotography },
    { id: "girl", title: "Portrait", alt: "Portrait photograph", src: girl },
    { id: "roads", title: "Open roads", alt: "Open road stretching into the distance", src: roads },
    { id: "street-men", title: "Candid portrait", alt: "Candid street portrait", src: streetMen },
    { id: "street", title: "Urban streets", alt: "Urban street scene", src: street },
    { id: "sunlight", title: "Natural light", alt: "Portrait in soft natural light", src: sunlight },
    { id: "cafe", title: "Cafe", alt: "Cafe scene", src: cafe },
    { id: "earrings", title: "Earrings", alt: "Close-up portrait showing earrings", src: earrings },
    { id: "flowers", title: "Nature", alt: "Flowers in natural light", src: flowers },
];

export const HERO_PHOTO_IDS: string[] = [
    "charminar-landscape",
    "girl",
    "color-street-photography",
    "sunlight",
];

export const EDITS: Edit[] = [
    { id: "charminar", title: "Charminar", before: charminarBefore, after: charminarAfter },
];

export const ABOUT = {
    heading: `Hi, I’m ${SITE.name}`,
    body: "I’m a portrait and travel photographer. I love capturing real moments, people and places in a natural way.",
    facts: ["Portraits", "Travel"],
    photo: {
        src: aboutPhoto,
        alt: "Photographer portrait",
    },
};