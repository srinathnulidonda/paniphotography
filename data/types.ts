// data/types.ts
import type { StaticImageData } from "next/image";

export type Photo = {
    id: string;
    title: string;
    alt?: string;
    src: StaticImageData;
};

export type Edit = {
    id: string;
    title: string;
    before: StaticImageData;
    after: StaticImageData;
};

export type NavLink = {
    label: string;
    href: string;
    cta?: boolean;
};