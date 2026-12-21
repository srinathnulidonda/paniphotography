// src/hooks/useScrolledPast.ts
"use client";

import { useSyncExternalStore } from "react";

function subscribe(onChange: () => void) {
  window.addEventListener("scroll", onChange, { passive: true });
  window.addEventListener("resize", onChange);
  return () => {
    window.removeEventListener("scroll", onChange);
    window.removeEventListener("resize", onChange);
  };
}

export function useScrolledPast(ratio: number, offset = 0, heroId = "top"): boolean {
  return useSyncExternalStore(
    subscribe,
    () => {
      const heroH = document.getElementById(heroId)?.offsetHeight ?? 0;
      return heroH > 0 && window.scrollY > heroH * ratio - offset;
    },
    () => false,
  );
}