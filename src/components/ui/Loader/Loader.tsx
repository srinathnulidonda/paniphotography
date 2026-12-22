// src/components/ui/Loader/Loader.tsx
"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { spaceGrotesk } from "@/config/fonts";
import { cn } from "@/lib/utils";
import styles from "./Loader.module.css";

interface LoaderProps {
    active: boolean;
    delay?: number;
    min?: number;
}

const LABEL = ["L", "o", "a", "d", "i", "n", "g", ".", ".", "."];

export default function Loader({ active, delay = 300, min = 600 }: LoaderProps) {
    const [show, setShow] = useState(false);
    const [logoOk, setLogoOk] = useState(true);
    const shownAt = useRef(0);

    useEffect(() => {
        let timer: number;
        if (active) {
            timer = window.setTimeout(() => {
                shownAt.current = performance.now();
                setShow(true);
            }, delay);
        } else {
            const wait = Math.max(0, min - (performance.now() - shownAt.current));
            timer = window.setTimeout(() => setShow(false), wait);
        }
        return () => window.clearTimeout(timer);
    }, [active, delay, min]);

    return (
        <div
            className={cn(styles.ld, spaceGrotesk.variable, show && styles.show)}
            role="status"
            aria-live="polite"
        >
            <span className="sr-only">Loading</span>
            <div className={styles.mark} aria-hidden="true">
                <svg className={styles.ring} viewBox="0 0 34 34">
                    <circle cx="17" cy="17" r="15.5" pathLength="100" />
                </svg>
                {logoOk && (
                    <Image
                        className={styles.logo}
                        src="/branding/loadinglogo.png"
                        alt=""
                        width={64}
                        height={64}
                        draggable={false}
                        onError={() => setLogoOk(false)}
                    />
                )}
            </div>
            <span className={styles.lbl} aria-hidden="true">
                {LABEL.map((c, i) => (
                    <span className={styles.ch} style={{ "--i": i } as CSSProperties} key={i}>
                        <span>{c}</span>
                    </span>
                ))}
            </span>
        </div>
    );
}