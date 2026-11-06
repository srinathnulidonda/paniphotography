// data/types.ts
import type { StaticImageData } from "next/image";

export type Category = "Portrait" | "Travel";

export type Photo = {
    id: string;
    category: Category;
    title: string;
    alt?: string;
    src: StaticImageData;
};

export type Edit = {
    id: string;
    title: string;
    category: Category;
    before: StaticImageData;
    after: StaticImageData;
};

export type NavLink = {
    label: string;
    href: string;
    cta?: boolean;
};