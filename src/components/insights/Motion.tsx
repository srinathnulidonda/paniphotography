// src/components/insights/Motion.tsx
"use client";

import { useEffect } from "react";

export default function Motion() {
    useEffect(() => {
        const query = "(hover: hover) and (pointer: fine) and (min-width: 1024px) and (prefers-reduced-motion: no-preference)";
        if (!window.matchMedia(query).matches) return;
        let current: HTMLElement | null = null;
        const reset = () => {
            current?.style.removeProperty("--rx");
            current?.style.removeProperty("--ry");
        };
        const move = (event: PointerEvent) => {
            const card = (event.target as Element).closest<HTMLElement>("[data-tilt]");
            if (card !== current) reset();
            current = card;
            if (!card) return;
            const box = card.getBoundingClientRect();
            card.style.setProperty("--rx", `${((box.top + box.height / 2 - event.clientY) / box.height) * 4}deg`);
            card.style.setProperty("--ry", `${((event.clientX - box.left - box.width / 2) / box.width) * 4}deg`);
        };
        document.addEventListener("pointermove", move, { passive: true });
        return () => {
            document.removeEventListener("pointermove", move);
            reset();
        };
    }, []);
    return null;
}