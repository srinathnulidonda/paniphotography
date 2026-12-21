// src/lib/utils.ts
import type { Photo } from "@/types/gallery";

export function cn(...classes: (string | false | null | undefined)[]): string {
  return classes.filter(Boolean).join(" ");
}

export const aspectOf = (p: Photo): number => p.image.width / p.image.height;

const PORTRAIT_EASE = 0.25;

export const layoutAspectOf = (p: Photo): number => {
  const ar = aspectOf(p);
  return ar < 1 ? ar + (1 - ar) * PORTRAIT_EASE : ar;
};

export const countText = (n: number) => n + (n === 1 ? " photo" : " photos");

export function scrollBehavior(): ScrollBehavior {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
}

export const FALLBACK_SRC = "/images/fallback.webp";