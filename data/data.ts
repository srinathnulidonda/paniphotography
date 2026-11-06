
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
    { id: "charminar-landscape", category: "Travel", title: "Charminar landscape", src: charminarLandscape },
    { id: "charminar", category: "Travel", title: "Charminar", src: charminar },
    { id: "color-street-photography", category: "Travel", title: "City colours", src: colorStreetPhotography },
    { id: "girl", category: "Portrait", title: "Portrait", src: girl },
    { id: "roads", category: "Travel", title: "Open roads", src: roads },
    { id: "street-men", category: "Portrait", title: "Candid portrait", src: streetMen },
    { id: "street", category: "Travel", title: "Urban streets", src: street },
    { id: "sunlight", category: "Portrait", title: "Natural light", src: sunlight },
    { id: "cafe", category: "Travel", title: "cafe", src: cafe },
    { id: "earrings", category: "Portrait", title: "earrings", src: earrings },
    { id: "flowers", category: "Portrait", title: "Nature", src: flowers },
];

export const HERO_PHOTO_IDS: string[] = [
    "charminar-landscape",
    "girl",
    "color-street-photography",
    "sunlight",
];


export const EDITS: Edit[] = [
    { id: "charminar", title: "charminar", category: "Travel", before: charminarBefore, after: charminarAfter },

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
