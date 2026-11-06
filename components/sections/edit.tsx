// components/sections/edit.tsx
"use client";

import Image from "next/image";
import { useState } from "react";
import { EDITS } from "@/data/data";
import type { Edit } from "@/data/types";
import { getRatio } from "@/data/utils";

function Compare({ edit }: { edit: Edit }) {
    const [pos, setPos] = useState(50);
    // Use the photo's own shape (clamped) instead of a fixed 4:3 so portraits aren't cropped hard.
    const ratio = Math.min(Math.max(getRatio(edit.after), 0.8), 1.6);

    return (
        <figure className="m-0">
            <div
                className="relative select-none overflow-hidden rounded-2xl bg-surface has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-2 has-[input:focus-visible]:outline-primary"
                style={{ aspectRatio: ratio }}
            >
                <div className="absolute inset-0">
                    <Image
                        src={edit.after}
                        alt=""
                        fill
                        sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
                        className="object-cover"
                    />
                </div>
                <div
                    className="absolute inset-0"
                    style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}
                >
                    <Image
                        src={edit.before}
                        alt=""
                        fill
                        sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
                        className="object-cover"
                    />
                </div>

                <input
                    type="range"
                    min={0}
                    max={100}
                    step={1}
                    value={pos}
                    onChange={(e) => setPos(Number(e.target.value))}
                    aria-label={`Compare original and edited: ${edit.title}`}
                    aria-valuetext={`${pos}% original, ${100 - pos}% edited`}
                    className="compare-range absolute inset-0 m-0 size-full cursor-ew-resize touch-pan-y opacity-0"
                />

                <div
                    className="pointer-events-none absolute inset-y-0 w-0.5 -translate-x-1/2 bg-white shadow-[0_0_0_1px_rgb(0_0_0/0.2)]"
                    style={{ left: `${pos}%` }}
                >
                    <span className="absolute left-1/2 top-1/2 grid size-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white text-[0.95rem] font-bold tracking-[2px] text-[#1f1f1f] shadow-md">
                        ‹ ›
                    </span>
                </div>

                <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute bottom-3.5 left-3.5 rounded-full bg-bg px-3 py-1 text-xs font-medium text-ink transition-opacity ${pos < 14 ? "opacity-0" : "opacity-100"
                        }`}
                >
                    Before
                </span>
                <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute bottom-3.5 right-3.5 rounded-full bg-bg px-3 py-1 text-xs font-medium text-ink transition-opacity ${pos > 86 ? "opacity-0" : "opacity-100"
                        }`}
                >
                    After
                </span>
            </div>
            <figcaption className="flex justify-between gap-3 px-1 pt-2.5">
                <span>{edit.title}</span>
                <span className="text-sm text-muted">{edit.category}</span>
            </figcaption>
        </figure>
    );
}

export function Edits() {
    return (
        <section id="edits" aria-labelledby="edits-title">
            <div className="wrap py-14 md:py-20">
                <h2
                    id="edits-title"
                    className="mb-3 text-[clamp(1.9rem,4vw,2.8rem)] font-normal tracking-tight"
                >
                    Edits
                </h2>
                <p className="mb-7 max-w-[56ch] text-muted">
                    Drag the slider to compare the original frame with the final edit.
                </p>
                <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3 3xl:gap-8">
                    {EDITS.map((edit) => (
                        <Compare key={edit.id} edit={edit} />
                    ))}
                </div>
            </div>
        </section>
    );
}
