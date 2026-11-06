// components/sections/about.tsx
import Image from "next/image";
import { ABOUT } from "@/data/data";
import { getRatio } from "@/data/utils";

export function About() {
    const { photo } = ABOUT;
    const ratio = getRatio(photo.src);

    return (
        <section id="about">
            <div className="wrap grid items-center gap-8 py-14 md:py-20 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14 3xl:gap-24">
                <div
                    className="relative mx-auto overflow-hidden rounded-[28px] bg-surface"
                    style={{
                        width: `min(100%, 26rem, calc(70svh * ${ratio}))`,
                        aspectRatio: ratio,
                    }}
                >
                    <Image
                        src={photo.src}
                        alt={photo.alt}
                        fill
                        sizes="(min-width: 1024px) 480px, 90vw"
                        className="object-cover"
                    />
                </div>

                <div>
                    <h2 className="mb-3 text-[clamp(1.9rem,4vw,2.8rem)] font-normal tracking-tight">
                        About
                    </h2>
                    <h3 className="mb-3 text-xl font-medium">{ABOUT.heading}</h3>
                    <p className="max-w-[56ch] text-muted">{ABOUT.body}</p>
                    <ul className="mt-6 flex flex-wrap gap-2.5">
                        {ABOUT.facts.map((fact) => (
                            <li
                                key={fact}
                                className="rounded-lg bg-surface px-4 py-2 text-sm font-medium"
                            >
                                {fact}
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
        </section>
    );
}