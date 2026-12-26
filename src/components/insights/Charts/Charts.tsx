// src/components/insights/Charts/Charts.tsx
"use client";

import { useId, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { number, shortDate } from "@/components/insights/format";
import { smoothPath, type XY } from "./path";
import styles from "./Charts.module.css";

type Point = { day: string; value: number };
type Slice = { label: string; value: number };

function bucket(points: Point[]) {
    const size = points.length > 31 ? 7 : 1;
    const groups: { key: string; label: string; value: number }[] = [];
    for (let end = points.length; end > 0; end -= size) {
        const slice = points.slice(Math.max(0, end - size), end);
        const first = shortDate(slice[0].day);
        const last = shortDate(slice[slice.length - 1].day);
        groups.unshift({
            key: slice[0].day,
            label: first === last ? first : `${first} – ${last}`,
            value: slice.reduce((sum, point) => sum + point.value, 0),
        });
    }
    return { groups, weekly: size === 7 };
}

function EmptyChart({ children }: { children: string }) {
    return (
        <div className={styles.empty}>
            <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M4 4v16h16M8 15v-3M12 15V9M16 15v-5" />
            </svg>
            <p>{children}</p>
        </div>
    );
}

export function TimeChart({ type, title, unit, points, className }: { type: "line" | "bar"; title: string; unit: string; points: Point[]; className: string }) {
    const [active, setActive] = useState<number | null>(null);
    const plot = useRef<HTMLDivElement>(null);
    const gradient = `fill-${useId().replace(/[^\w-]/g, "")}`;
    const { groups, weekly } = bucket(points);
    const count = groups.length;
    const max = Math.max(...groups.map((group) => group.value), 0);
    const period = weekly ? "week" : "day";
    const heading = `${title} by ${period}`;

    if (max === 0) {
        return (
            <figure className={className}>
                <figcaption className={styles.title}>{heading}</figcaption>
                <EmptyChart>{`No ${unit} recorded in this period. Try a longer range or check back tomorrow.`}</EmptyChart>
            </figure>
        );
    }

    const raw = max / 4;
    const power = 10 ** Math.floor(Math.log10(raw));
    const ratio = raw / power;
    const step = Math.max(1, (ratio <= 1 ? 1 : ratio <= 2 ? 2 : ratio <= 5 ? 5 : 10) * power);
    const top = step * 4;
    const x = (i: number) => (type === "line" && count > 1 ? (i / (count - 1)) * 100 : ((i + 0.5) / count) * 100);
    const y = (value: number) => 100 - (value / top) * 100;
    const coordinates = groups.map((group, i): XY => [x(i), y(group.value)]);
    const line = smoothPath(coordinates);
    const ticks = [...new Set(Array.from({ length: 7 }, (_, k) => Math.round((k * (count - 1)) / 6)))];
    const major = [0, Math.round((count - 1) / 2), count - 1];
    const current = active !== null && active < count ? active : null;
    const shown = current ?? count - 1;
    const average = groups.reduce((sum, group) => sum + group.value, 0) / count;

    const pick = (event: PointerEvent) => {
        const box = plot.current!.getBoundingClientRect();
        const position = (event.clientX - box.left) / box.width;
        const index = type === "line" ? Math.round(position * (count - 1)) : Math.floor(position * count);
        setActive(Math.max(0, Math.min(count - 1, index)));
    };

    const move = (event: KeyboardEvent) => {
        const next: Record<string, number | null> = {
            ArrowLeft: Math.max(0, shown - 1),
            ArrowDown: Math.max(0, shown - 1),
            ArrowRight: Math.min(count - 1, shown + 1),
            ArrowUp: Math.min(count - 1, shown + 1),
            Home: 0,
            End: count - 1,
            Escape: null,
        };
        if (!(event.key in next)) return;
        event.preventDefault();
        setActive(next[event.key]);
    };

    return (
        <figure className={className}>
            <figcaption className={styles.title}>{heading}</figcaption>
            <div className={styles.stats}>
                <span><i aria-hidden="true" />{title}</span>
                <span>Peak <b>{number(max)}</b></span>
                <span>Average per {period} <b>{number(average)}</b></span>
            </div>
            <div className={styles.chart}>
                <div className={styles.yAxis} aria-hidden="true">
                    {[4, 3, 2, 1, 0].map((n) => (
                        <span key={n}>{number(step * n)}</span>
                    ))}
                </div>
                <div
                    ref={plot}
                    className={styles.plot}
                    role="slider"
                    tabIndex={0}
                    aria-label={`${heading}. Use arrow keys to read values`}
                    aria-valuemin={0}
                    aria-valuemax={count - 1}
                    aria-valuenow={shown}
                    aria-valuetext={`${groups[shown].label}: ${number(groups[shown].value)} ${unit}`}
                    onPointerDown={pick}
                    onPointerMove={pick}
                    onPointerCancel={() => setActive(null)}
                    onPointerLeave={(event) => event.pointerType === "mouse" && setActive(null)}
                    onFocus={() => setActive((value) => value ?? count - 1)}
                    onBlur={() => setActive(null)}
                    onKeyDown={move}
                >
                    <div className={styles.grid} aria-hidden="true">
                        {[0, 1, 2, 3, 4].map((n) => (
                            <span key={n} />
                        ))}
                    </div>
                    {type === "line" ? (
                        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className={`${styles.svg} ${styles.reveal}`} aria-hidden="true">
                            <defs>
                                <linearGradient id={gradient} x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="0" className={styles.stopTop} />
                                    <stop offset="1" className={styles.stopBottom} />
                                </linearGradient>
                            </defs>
                            <path d={`${line} L${x(count - 1)},100 L${x(0)},100 Z`} fill={`url(#${gradient})`} />
                            <path d={line} className={styles.line} vectorEffect="non-scaling-stroke" />
                        </svg>
                    ) : (
                        <svg className={`${styles.svg} ${styles.grow}`} aria-hidden="true">
                            <defs>
                                <linearGradient id={gradient} x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="0" className={styles.barTop} />
                                    <stop offset="1" className={styles.barBottom} />
                                </linearGradient>
                            </defs>
                            {groups.map((group, i) =>
                                group.value > 0 ? (
                                    <rect
                                        key={group.key}
                                        x={`${x(i) - 32 / count}%`}
                                        y={`${y(group.value)}%`}
                                        width={`${64 / count}%`}
                                        height={`${100 - y(group.value) + 10}%`}
                                        rx="5"
                                        fill={`url(#${gradient})`}
                                        className={styles.column}
                                        data-dim={(current !== null && current !== i) || undefined}
                                    />
                                ) : null,
                            )}
                        </svg>
                    )}
                    {current !== null && (
                        <>
                            <span className={styles.cursor} style={{ left: `${x(current)}%` }} />
                            <span className={styles.level} style={{ top: `${y(groups[current].value)}%` }} />
                            {type === "line" && <span className={styles.point} style={{ left: `${x(current)}%`, top: `${y(groups[current].value)}%` }} />}
                            <span
                                className={styles.tooltip}
                                data-low={y(groups[current].value) < 40 || undefined}
                                style={{ left: `${x(current)}%`, translate: `-${x(current)}% 0` }}
                            >
                                <b>{number(groups[current].value)} {unit}</b>
                                {groups[current].label}
                            </span>
                        </>
                    )}
                </div>
                <div className={styles.xAxis} aria-hidden="true">
                    {ticks.map((i) => (
                        <span key={i} data-minor={!major.includes(i) || undefined} style={{ left: `${x(i)}%`, translate: `-${x(i)}% 0` }}>
                            {shortDate(groups[i].key)}
                        </span>
                    ))}
                </div>
            </div>
            <details className={styles.details}>
                <summary>View as a list</summary>
                <ul>
                    {groups.map((group) => (
                        <li key={group.key}>
                            <span>{group.label}</span>
                            <b>{number(group.value)}</b>
                        </li>
                    ))}
                </ul>
            </details>
        </figure>
    );
}

export function Donut({ title, unit, rows, className }: { title: string; unit: string; rows: Slice[]; className: string }) {
    const [active, setActive] = useState<number | null>(null);
    const sorted = rows.filter((row) => row.value > 0).sort((a, b) => b.value - a.value);
    const rest = sorted.slice(5).reduce((sum, row) => sum + row.value, 0);
    const slices = rest ? [...sorted.slice(0, 5), { label: "Other", value: rest }] : sorted.slice(0, 5);
    const total = slices.reduce((sum, row) => sum + row.value, 0);
    const current = active === null ? undefined : slices[active];
    let offset = 0;

    return (
        <figure className={className}>
            <figcaption className={styles.title}>{title}</figcaption>
            {total === 0 ? (
                <EmptyChart>Nothing recorded in this period yet.</EmptyChart>
            ) : (
                <div className={styles.donutBox} onPointerLeave={(event) => event.pointerType === "mouse" && setActive(null)}>
                    <div className={styles.donut}>
                        <svg viewBox="0 0 40 40" aria-hidden="true">
                            {slices.map((row, i) => {
                                const share = (row.value / total) * 100;
                                const start = offset;
                                offset += share;
                                return (
                                    <circle
                                        key={row.label}
                                        cx="20"
                                        cy="20"
                                        r="15.915"
                                        className={styles.ring}
                                        style={{ stroke: `var(--c${i + 1})` }}
                                        strokeDasharray={`${slices.length > 1 ? Math.max(share - 0.7, 0.2) : share} 100`}
                                        strokeDashoffset={-start}
                                        data-active={active === i || undefined}
                                        data-dim={(active !== null && active !== i) || undefined}
                                        onPointerEnter={() => setActive(i)}
                                        onPointerDown={() => setActive(i)}
                                    />
                                );
                            })}
                        </svg>
                        <div className={styles.center} aria-live="polite">
                            <b>{number(current?.value ?? total)}</b>
                            <span>{current?.label ?? unit}</span>
                        </div>
                    </div>
                    <ul className={styles.legend}>
                        {slices.map((row, i) => (
                            <li key={row.label}>
                                <button
                                    type="button"
                                    aria-pressed={active === i}
                                    onPointerEnter={() => setActive(i)}
                                    onFocus={() => setActive(i)}
                                    onBlur={() => setActive(null)}
                                    onClick={() => setActive(i)}
                                >
                                    <i aria-hidden="true" style={{ background: `var(--c${i + 1})` }} />
                                    <span>{row.label}</span>
                                    <b>{number(row.value)} ({Math.round((row.value / total) * 100)}%)</b>
                                </button>
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </figure>
    );
}