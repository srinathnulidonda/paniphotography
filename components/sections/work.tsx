// components/sections/work.tsx
"use client";

import Image from "next/image";
import {
    useCallback,
    useEffect,
    useMemo,
    useRef,
    useState,
    type TouchEvent,
} from "react";
import { CATEGORIES } from "@/data/constant";
import type { Category } from "@/data/types";
import { getPhotosByCategory, getRatio } from "@/data/utils";

type Filter = "All" | Category;

export function Work() {
    const [filter, setFilter] = useState<Filter>("All");
    const [open, setOpen] = useState<number | null>(null);
    const trigger = useRef<HTMLElement | null>(null);
    const dialog = useRef<HTMLDivElement>(null);
    const touch = useRef({ x: 0, y: 0 });

    const list = useMemo(() => getPhotosByCategory(filter), [filter]);
    const current = open === null ? null : list[open];
    const currentRatio = current ? getRatio(current.src) : 1;
    const isOpen = open !== null;
    const total = list.length;

    const close = useCallback(() => {
        setOpen(null);
        trigger.current?.focus();
    }, []);

    const step = useCallback(
        (delta: number) => {
            if (total === 0) return;
            setOpen((i) => (i === null ? i : (i + delta + total) % total));
        },
        [total],
    );

    useEffect(() => {
        if (!isOpen) return;
        const previous = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        dialog.current?.querySelector<HTMLElement>("button")?.focus();

        const onKey = (e: KeyboardEvent) => {
            if (e.key === "Escape") close();
            else if (e.key === "ArrowLeft") step(-1);
            else if (e.key === "ArrowRight") step(1);
            else if (e.key === "Tab") {
                const items = Array.from(
                    dialog.current?.querySelectorAll<HTMLElement>("button") ?? [],
                ).filter((el) => el.offsetParent !== null);
                if (!items.length) return;
                const first = items[0];
                const last = items[items.length - 1];
                if (e.shiftKey && document.activeElement === first) {
                    e.preventDefault();
                    last.focus();
                } else if (!e.shiftKey && document.activeElement === last) {
                    e.preventDefault();
                    first.focus();
                }
            }
        };

        document.addEventListener("keydown", onKey);
        return () => {
            document.body.style.overflow = previous;
            document.removeEventListener("keydown", onKey);
        };
    }, [isOpen, close, step]);

    const onTouchEnd = (e: TouchEvent) => {
        const dx = e.changedTouches[0].clientX - touch.current.x;
        const dy = e.changedTouches[0].clientY - touch.current.y;
        if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) {
            step(dx < 0 ? 1 : -1);
        }
    };

    return (
        <section id="work">
            <div className="wrap py-14 md:py-20">
                <h2 className="mb-3 text-[clamp(1.9rem,4vw,2.8rem)] font-normal tracking-tight">
                    Portfolio
                </h2>
                <p className="mb-7 max-w-[56ch] text-muted">
                    A few favourite frames from portrait and travel shoots.
                </p>

                <div
                    role="group"
                    aria-label="Filter photos by category"
                    className="mb-7 flex flex-wrap gap-2"
                >
                    {CATEGORIES.map((c) => (
                        <button
                            key={c.value}
                            type="button"
                            aria-pressed={filter === c.value}
                            onClick={() => setFilter(c.value)}
                            className={`h-10 rounded-lg border px-4 text-sm font-medium transition-colors ${filter === c.value
                                ? "border-primary-container bg-primary-container text-on-primary-container"
                                : "border-line text-muted hover:bg-surface"
                                }`}
                        >
                            {c.label}
                            <span className="ml-1.5 opacity-70">
                                {getPhotosByCategory(c.value).length}
                            </span>
                        </button>
                    ))}
                </div>

                <div className="columns-2 gap-3 sm:gap-4 md:columns-3 lg:columns-4">
                    {list.map((photo, i) => (
                        <button
                            key={photo.id}
                            type="button"
                            aria-label={`Open ${photo.title}`}
                            aria-haspopup="dialog"
                            onClick={(e) => {
                                trigger.current = e.currentTarget;
                                setOpen(i);
                            }}
                            className="group mb-3 block w-full break-inside-avoid text-left sm:mb-4"
                        >
                            <span
                                className="relative block w-full overflow-hidden rounded-2xl bg-surface outline outline-[3px] outline-transparent transition-colors group-hover:outline-primary-container"
                                style={{ aspectRatio: getRatio(photo.src) }}
                            >
                                <Image
                                    src={photo.src}
                                    alt=""
                                    fill
                                    sizes="(min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw"
                                    className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                                />
                            </span>
                            <span className="block px-1 pt-2.5">
                                <span className="block">{photo.title}</span>
                                <span className="block text-sm text-muted">
                                    {photo.category}
                                </span>
                            </span>
                        </button>
                    ))}
                </div>
            </div>

            {current ? (
                <div
                    ref={dialog}
                    role="dialog"
                    aria-modal="true"
                    aria-label={`Photo viewer: ${current.title}`}
                    className="fixed inset-0 z-40 grid place-items-center bg-black/85 p-5 backdrop-blur-sm"
                    onClick={(e) => {
                        if (e.target === e.currentTarget) close();
                    }}
                    onTouchStart={(e) => {
                        touch.current = {
                            x: e.touches[0].clientX,
                            y: e.touches[0].clientY,
                        };
                    }}
                    onTouchEnd={onTouchEnd}
                >
                    <button
                        type="button"
                        aria-label="Close"
                        onClick={close}
                        className="absolute right-3 top-3 size-12 rounded-full text-3xl leading-none text-white transition-colors hover:bg-white/10"
                    >
                        ×
                    </button>
                    {total > 1 ? (
                        <>
                            <button
                                type="button"
                                aria-label="Previous"
                                onClick={() => step(-1)}
                                className="absolute left-3 top-1/2 hidden size-12 -translate-y-1/2 rounded-full bg-bg pb-0.5 text-3xl leading-none text-ink transition-colors hover:bg-primary-container sm:block"
                            >
                                ‹
                            </button>
                            <button
                                type="button"
                                aria-label="Next"
                                onClick={() => step(1)}
                                className="absolute right-3 top-1/2 hidden size-12 -translate-y-1/2 rounded-full bg-bg pb-0.5 text-3xl leading-none text-ink transition-colors hover:bg-primary-container sm:block"
                            >
                                ›
                            </button>
                        </>
                    ) : null}

                    <div>
                        <div
                            className="relative overflow-hidden rounded-2xl"
                            style={{
                                width: `min(90vw, calc(74svh * ${currentRatio}))`,
                                aspectRatio: currentRatio,
                            }}
                        >
                            <Image
                                src={current.src}
                                alt={current.alt ?? current.title}
                                fill
                                sizes="90vw"
                                className="object-cover"
                            />
                        </div>
                        <p
                            aria-live="polite"
                            className="mt-3.5 text-center text-[#e3e3e3]"
                        >
                            {current.title} – {current.category}
                            <span className="block text-sm text-[#c4c7c5]">
                                {(open ?? 0) + 1} / {total}
                            </span>
                        </p>
                    </div>
                </div>
            ) : null}
        </section>
    );
}