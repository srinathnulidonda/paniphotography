// components/sections/hero.tsx
"use client";

import Image from "next/image";
import { useEffect, useState, useSyncExternalStore } from "react";
import { HERO_ROTATE_MS, SITE } from "@/data/constant";
import { HERO_PHOTO_IDS } from "@/data/data";
import type { Photo } from "@/data/types";
import { getPhotoById } from "@/data/utils";

const slides = HERO_PHOTO_IDS.map((id) => getPhotoById(id)).filter(
    (photo): photo is Photo => Boolean(photo),
);

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

function subscribeReducedMotion(onChange: () => void) {
    const mq = window.matchMedia(REDUCED_MOTION);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
}

export function Hero() {
    const [index, setIndex] = useState(0);
    const [hovered, setHovered] = useState(false);
    const [focused, setFocused] = useState(false);
    const reduceMotion = useSyncExternalStore(
        subscribeReducedMotion,
        () => window.matchMedia(REDUCED_MOTION).matches,
        () => false,
    );

    const count = slides.length;
    const playing = count > 1 && !hovered && !focused && !reduceMotion;

    useEffect(() => {
        if (!playing) return;
        const timer = setTimeout(
            () => setIndex((i) => (i + 1) % count),
            HERO_ROTATE_MS,
        );
        return () => clearTimeout(timer);
    }, [playing, index, count]);

    const go = (i: number) => setIndex((i + count) % count);

    return (
        <section id="home" aria-label="Introduction">
            <div className="wrap grid items-center gap-8 pb-8 pt-2 md:pb-12 md:pt-2 lg:grid-cols-[1.05fr_1fr] lg:gap-14 lg:pb-16 lg:pt-4 3xl:gap-24">
                <div>
                    <span className="mb-5 inline-flex h-8 items-center gap-2 rounded-lg bg-primary-container px-3.5 text-sm font-medium text-on-primary-container">
                        <span
                            aria-hidden="true"
                            className="size-2 rounded-full bg-primary"
                        />
                        {SITE.status}
                    </span>
                    <h1 className="text-[clamp(2.5rem,6vw,4.5rem)] font-normal leading-[1.08] tracking-tight">
                        {SITE.headline}
                    </h1>
                    <p className="mb-8 mt-5 max-w-[42ch] text-lg text-muted md:text-xl">
                        {SITE.intro}
                    </p>
                    <div className="flex flex-wrap gap-3">
                        <a href="#work" className="btn">
                            View work
                        </a>
                        <a href="#contact" className="btn-outline">
                            Contact
                        </a>
                    </div>
                </div>

                {count > 0 ? (
                    <div
                        role="region"
                        aria-roledescription="carousel"
                        aria-label="Featured photos"
                        onPointerEnter={(e) => {
                            if (e.pointerType === "mouse") setHovered(true);
                        }}
                        onPointerLeave={() => setHovered(false)}
                        onFocus={(e) => {
                            if (e.target.matches(":focus-visible")) setFocused(true);
                        }}
                        onBlur={() => setFocused(false)}
                        className="relative mx-auto aspect-[4/5] w-full max-w-md overflow-hidden rounded-[28px] bg-surface sm:max-w-lg lg:max-w-[min(100%,calc((100svh_-_9rem)_*_0.8))]"
                    >
                        <div aria-live={playing ? "off" : "polite"} className="contents">
                            {slides.map((photo, i) => (
                                <div
                                    key={photo.id}
                                    role="group"
                                    aria-roledescription="slide"
                                    aria-label={`${i + 1} of ${count}`}
                                    aria-hidden={i !== index}
                                    className={`absolute inset-0 transition-opacity duration-700 ${i === index ? "opacity-100" : "opacity-0"
                                        }`}
                                >
                                    <Image
                                        src={photo.src}
                                        alt={photo.alt ?? photo.title}
                                        fill
                                        priority={i === 0}
                                        sizes="(min-width: 1024px) 50vw, 100vw"
                                        className="object-cover"
                                    />
                                </div>
                            ))}
                        </div>

                        <span className="absolute left-4 top-4 rounded-full bg-bg px-3.5 py-1.5 text-sm font-medium text-ink">
                            {slides[index]?.category}
                        </span>

                        {count > 1 ? (
                            <>
                                <button
                                    type="button"
                                    aria-label="Previous photo"
                                    onClick={() => go(index - 1)}
                                    className="absolute left-3 top-1/2 size-11 -translate-y-1/2 rounded-full bg-bg pb-0.5 text-2xl leading-none text-ink transition-colors hover:bg-primary-container"
                                >
                                    ‹
                                </button>
                                <button
                                    type="button"
                                    aria-label="Next photo"
                                    onClick={() => go(index + 1)}
                                    className="absolute right-3 top-1/2 size-11 -translate-y-1/2 rounded-full bg-bg pb-0.5 text-2xl leading-none text-ink transition-colors hover:bg-primary-container"
                                >
                                    ›
                                </button>

                                <div className="pointer-events-none absolute inset-x-0 bottom-4 flex justify-center">
                                    <div className="pointer-events-auto flex items-center rounded-full bg-black/40 px-3.5 py-2 backdrop-blur-sm">
                                        <div className="flex items-center gap-2">
                                            {slides.map((photo, i) => (
                                                <button
                                                    key={photo.id}
                                                    type="button"
                                                    aria-label={`Show photo ${i + 1}`}
                                                    aria-current={i === index}
                                                    onClick={() => setIndex(i)}
                                                    className={`relative h-2 rounded-full transition-all after:absolute after:-inset-2 after:content-[''] ${i === index
                                                        ? "w-6 bg-white"
                                                        : "w-2 bg-white/60"
                                                        }`}
                                                />
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </>
                        ) : null}
                    </div>
                ) : null}
            </div>
        </section>
    );
}