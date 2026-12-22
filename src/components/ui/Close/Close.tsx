// src/components/ui/Close/Close.tsx
"use client";

import {
    useEffect,
    useRef,
    useState,
    type ButtonHTMLAttributes,
    type CSSProperties,
} from "react";
import { spaceGrotesk } from "@/config/fonts";
import { cn } from "@/lib/utils";
import styles from "./Close.module.css";

type CloseProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "type" | "children"> & {
    label?: string;
};

const HOLD_MS = 1900;

export default function Close({
    label = "Close",
    className,
    onPointerEnter,
    onPointerLeave,
    onPointerDown,
    onClick,
    onFocus,
    onBlur,
    ...rest
}: CloseProps) {
    const [on, setOn] = useState(false);
    const [kbd, setKbd] = useState(false);
    const timer = useRef<number | undefined>(undefined);

    useEffect(() => () => window.clearTimeout(timer.current), []);

    const hold = () => {
        window.clearTimeout(timer.current);
        setOn(true);
        timer.current = window.setTimeout(() => setOn(false), HOLD_MS);
    };

    return (
        <span className={cn(styles.slot, spaceGrotesk.variable)}>
            <button
                {...rest}
                type="button"
                className={cn(styles.cb, (on || kbd) && styles.open, kbd && styles.kbd, className)}
                aria-label={label}
                data-ui
                data-close
                onPointerEnter={(e) => {
                    onPointerEnter?.(e);
                    if (e.pointerType !== "mouse") return;
                    window.clearTimeout(timer.current);
                    setOn(true);
                }}
                onPointerLeave={(e) => {
                    onPointerLeave?.(e);
                    if (e.pointerType !== "mouse") return;
                    window.clearTimeout(timer.current);
                    setOn(false);
                }}
                onPointerDown={(e) => {
                    onPointerDown?.(e);
                    if (e.pointerType !== "mouse") hold();
                }}
                onClick={(e) => {
                    onClick?.(e);
                    if (e.detail === 0) hold();
                }}
                onFocus={(e) => {
                    onFocus?.(e);
                    setKbd(e.currentTarget.matches(":focus-visible"));
                }}
                onBlur={(e) => {
                    onBlur?.(e);
                    setKbd(false);
                }}
            >
                <span className={cn(styles.shape, styles.halo)} aria-hidden="true">
                    <i className={styles.cl} />
                    <i className={styles.bd} />
                    <i className={styles.cr} />
                </span>
                <span className={cn(styles.shape, styles.glass)} aria-hidden="true">
                    <i className={styles.cl} />
                    <i className={styles.bd} />
                    <i className={styles.cr} />
                </span>
                <span className={cn(styles.shape, styles.fill)} aria-hidden="true">
                    <i className={styles.cl} />
                    <i className={styles.bd} />
                    <i className={styles.cr} />
                </span>
                <span className={styles.lbl} aria-hidden="true">
                    {Array.from(label).map((c, i) => (
                        <span className={styles.ch} style={{ "--i": i } as CSSProperties} key={i}>
                            {c}
                        </span>
                    ))}
                </span>
                <svg className={styles.ico} viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M6 6l12 12" />
                    <path d="M18 6L6 18" />
                </svg>
                <span className={styles.ring} aria-hidden="true" />
                <span className={styles.hit} aria-hidden="true" />
            </button>
        </span>
    );
}