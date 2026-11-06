// data/utils.ts
import type { StaticImageData } from "next/image";
import { CONTACT } from "./constant";
import { PHOTOS } from "./data";
import type { Category, Photo } from "./types";

export function whatsappUrl(text: string): string {
    return `https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(text)}`;
}

export function mailtoUrl(subject: string, body: string): string {
    return `mailto:${CONTACT.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export function getPhotosByCategory(category: "All" | Category): Photo[] {
    return category === "All"
        ? PHOTOS
        : PHOTOS.filter((photo) => photo.category === category);
}

export function getPhotoById(id: string): Photo | undefined {
    return PHOTOS.find((photo) => photo.id === id);
}

export function getRatio(src: StaticImageData): number {
    return src.width / src.height;
}
