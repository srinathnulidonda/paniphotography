// src/app/insights/page.tsx
import type { Metadata } from "next";
import { cookies } from "next/headers";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense, useId, type CSSProperties, type ReactNode } from "react";
import { Donut, TimeChart } from "@/components/insights/Charts/Charts";
import { smoothPath, type XY } from "@/components/insights/Charts/path";
import { number, shortDate } from "@/components/insights/format";
import Motion from "@/components/insights/Motion";
import Navbar from "@/components/insights/Navbar/Navbar";
import Sidebar, { TABS, type Tab } from "@/components/insights/Sidebar/Sidebar";
import { getBehaviour, getSearch, getSpeed, getTraffic, type Row, type Strategy } from "@/lib/insights";
import { COOKIE, getUsername, verifySession } from "@/lib/session";
import styles from "./insights.module.css";

export const maxDuration = 60;
export const metadata: Metadata = { title: "Insights", robots: { index: false, follow: false } };

type Cell = string | number | null;
type Record_ = Record<string, Cell>;
type Column = { key: string; label: string; suffix?: string };
type View = { tab: Tab; days: number; sort: string; retry: string };
type Compare = { text: string; tone: "good" | "bad" | "warn" | "flat" };

const RANGES = [7, 28, 90];
const order = (index: number) => ({ "--i": Math.min(index, 8) }) as CSSProperties;
const words = (value: string) => {
    const spaced = value.replace(/([a-z])([A-Z])/g, "$1 $2").replace(/_/g, " ").toLowerCase();
    return spaced.charAt(0).toUpperCase() + spaced.slice(1);
};
const regions = new Intl.DisplayNames(["en"], { type: "region" });
const country = (code: string) => (/^[A-Z]{2}$/.test(code) ? (regions.of(code) ?? code) : code);

function compare(now: number, before: number | null | undefined, days: number, lowerIsBetter = false): Compare {
    if (!before) return { text: `No data for the previous ${days} days`, tone: "flat" };
    const percent = Math.round(((now - before) / before) * 100);
    if (percent === 0) return { text: `Level with the previous ${days} days (${number(before)})`, tone: "flat" };
    const better = lowerIsBetter ? percent < 0 : percent > 0;
    return {
        text: `${percent > 0 ? "▲" : "▼"} ${Math.abs(percent)}% vs previous ${days} days (${number(before)})`,
        tone: better ? "good" : "bad",
    };
}

function Freshness({ at, every }: { at: string; every: string }) {
    const stamp = new Date(at).toLocaleString("en-IN", {
        day: "numeric",
        month: "short",
        hour: "numeric",
        minute: "2-digit",
        timeZone: "Asia/Kolkata",
    });
    return (
        <p className={styles.fresh}>
            <span aria-hidden="true" className={styles.dot} />
            <span>
                Fetched <time dateTime={at}>{stamp} IST</time>, refreshes {every}
            </span>
        </p>
    );
}

function Section({ title, hint, fresh, children }: { title: string; hint: string; fresh?: ReactNode; children: ReactNode }) {
    return (
        <section className={styles.section}>
            <div className={styles.sectionHead}>
                <div>
                    <h2 className={styles.heading}>{title}</h2>
                    <p className={styles.hint}>{hint}</p>
                </div>
                {fresh}
            </div>
            <div className={styles.bento}>{children}</div>
        </section>
    );
}

function ErrorState({ message, href }: { message: string; href: string }) {
    return (
        <div role="alert" className={`${styles.card} ${styles.state} ${styles.error}`}>
            <span aria-hidden="true" className={styles.stateIcon}>!</span>
            <h3 className={styles.subheading}>This data didn’t load</h3>
            <p>{message}</p>
            <a href={href} className={styles.button}>Try again</a>
        </div>
    );
}

function Empty({ children }: { children: ReactNode }) {
    return (
        <div className={styles.state}>
            <span aria-hidden="true" className={styles.stateIcon}>∅</span>
            <p>{children}</p>
        </div>
    );
}

function Sparkline({ values }: { values: number[] }) {
    const gradient = `spark-${useId().replace(/[^\w-]/g, "")}`;
    if (values.length < 2) return <div className={styles.spark} aria-hidden="true" />;
    const min = Math.min(...values);
    const range = Math.max(...values) - min || 1;
    const points = values.map((value, i): XY => [(i / (values.length - 1)) * 100, 29 - ((value - min) / range) * 26]);
    const line = smoothPath(points);
    const [lastX, lastY] = points[points.length - 1];
    return (
        <svg viewBox="0 0 100 32" preserveAspectRatio="none" className={styles.spark} aria-hidden="true">
            <defs>
                <linearGradient id={gradient} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" className={styles.sparkTop} />
                    <stop offset="1" className={styles.sparkBottom} />
                </linearGradient>
            </defs>
            <path d={`${line} L100,32 L0,32 Z`} fill={`url(#${gradient})`} />
            <path d={line} className={styles.sparkLine} vectorEffect="non-scaling-stroke" />
            <path d={`M${lastX},${lastY}h0`} className={styles.sparkDot} vectorEffect="non-scaling-stroke" />
        </svg>
    );
}

function Kpi({ label, value, explain, comparison, trend, index, className = styles.kpi }: {
    label: string;
    value: string;
    explain: string;
    comparison: Compare;
    trend?: number[];
    index: number;
    className?: string;
}) {
    return (
        <article className={`${styles.card} ${styles.lift} ${className}`} style={order(index)} data-tilt>
            <h3 className={styles.kpiLabel}>{label}</h3>
            <p className={styles.kpiValue}>{value}</p>
            <p className={styles.delta} data-tone={comparison.tone}>{comparison.text}</p>
            {trend && <Sparkline values={trend} />}
            <p className={styles.explain}>{explain}</p>
        </article>
    );
}

function BarList({ title, rows, index, className = styles.third, empty = "Nothing recorded in this period yet." }: { title: string; rows: Row[]; index: number; className?: string; empty?: string }) {
    const max = Math.max(...rows.map((row) => row.value), 1);
    return (
        <div className={`${styles.card} ${className}`} style={order(index)}>
            <h3 className={styles.subheading}>{title}</h3>
            {rows.length === 0 ? (
                <Empty>{empty}</Empty>
            ) : (
                <ul className={styles.bars}>
                    {rows.map((row, i) => (
                        <li key={`${row.label}-${i}`} className={styles.bar}>
                            <span aria-hidden="true" className={styles.fill} style={{ width: `${(row.value / max) * 100}%` }} />
                            <span className={styles.name}>
                                {row.label}
                                {row.note && <small>{row.note}</small>}
                            </span>
                            <span className={styles.count}>{number(row.value)}</span>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}

function DataTable({ id, title, columns, rows, view, empty, full }: { id: string; title: string; columns: Column[]; rows: Record_[]; view: View; empty: string; full?: boolean }) {
    const [table, key, direction] = view.sort.split(":");
    const active = table === id && columns.some((c) => c.key === key) ? key : "";
    const sorted = [...rows].sort((a, b) => {
        if (!active) return 0;
        const left = a[active];
        const right = b[active];
        if (left === null) return 1;
        if (right === null) return -1;
        const result = typeof left === "number" && typeof right === "number" ? left - right : String(left).localeCompare(String(right));
        return direction === "asc" ? result : -result;
    });
    const link = (column: Column) => {
        const numeric = typeof rows[0]?.[column.key] === "number";
        const next = active === column.key ? (direction === "asc" ? "desc" : "asc") : numeric ? "desc" : "asc";
        return (
            <Link
                href={`/insights?tab=${view.tab}&days=${view.days}&sort=${id}:${encodeURIComponent(column.key)}:${next}#${id}`}
                prefetch={false}
                scroll={false}
                className={styles.sort}
                aria-current={active === column.key ? "true" : undefined}
            >
                {column.label}
                <span aria-hidden="true">{active === column.key ? (direction === "asc" ? "↑" : "↓") : "↕"}</span>
            </Link>
        );
    };
    return (
        <div className={`${styles.card} ${styles.tableBox} ${full ? styles.full : ""}`} id={id}>
            <h3 className={styles.subheading}>{title}</h3>
            {rows.length === 0 ? (
                <Empty>{empty}</Empty>
            ) : (
                <>
                    <div className={styles.sortBar} role="group" aria-label={`Sort ${title}`}>
                        {columns.map((column) => (
                            <span key={column.key}>{link(column)}</span>
                        ))}
                    </div>
                    <table className={styles.table} role="table" aria-label={title}>
                        <thead role="rowgroup">
                            <tr role="row">
                                {columns.map((column) => (
                                    <th
                                        key={column.key}
                                        role="columnheader"
                                        aria-sort={active === column.key ? (direction === "asc" ? "ascending" : "descending") : undefined}
                                    >
                                        {link(column)}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody role="rowgroup">
                            {sorted.map((row, i) => (
                                <tr key={i} role="row" data-extra={i >= 10 || undefined}>
                                    {columns.map((column) => {
                                        const value = row[column.key];
                                        return (
                                            <td key={column.key} role="cell" data-label={column.label}>
                                                {typeof value === "number" ? `${number(value)}${column.suffix ?? ""}` : (value ?? "–")}
                                            </td>
                                        );
                                    })}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    {rows.length > 10 && (
                        <label className={styles.more}>
                            <input type="checkbox" />
                            Show all {rows.length} rows
                        </label>
                    )}
                </>
            )}
        </div>
    );
}

async function Traffic({ view }: { view: View }) {
    const result = await getTraffic(view.days);
    const full = view.tab === "traffic";
    const hint =
        view.days > 30
            ? "Vercel Web Analytics. Showing the last 30 days only because of the Hobby plan limit."
            : "Vercel Web Analytics. Who visited your site and where they came from.";
    if (result.error !== undefined) {
        return (
            <Section title="Traffic" hint={hint}>
                <ErrorState message={result.error} href={view.retry} />
            </Section>
        );
    }
    const { data } = result;
    const perVisitor = data.total.pageviews / Math.max(data.total.visitors, 1);
    const perBefore = data.before ? data.before.pageviews / Math.max(data.before.visitors, 1) : null;
    const versus = (now: number, before?: number | null): Compare =>
        data.days === 7 ? compare(now, before, 7) : { text: `Last ${data.days} days. Comparison is on the 7 day view`, tone: "flat" };
    const countries = data.countries.map((row) => ({ ...row, label: country(row.label) }));
    return (
        <Section title="Traffic" hint={hint} fresh={<Freshness at={result.fetchedAt} every="every 10 minutes" />}>
            <Kpi index={0} label="Visitors" value={number(data.total.visitors)} trend={data.trend.map((p) => p.visitors)} comparison={versus(data.total.visitors, data.before?.visitors)} explain="People who came to your site." />
            <Kpi index={1} label="Page views" value={number(data.total.pageviews)} trend={data.trend.map((p) => p.views)} comparison={versus(data.total.pageviews, data.before?.pageviews)} explain="Total pages opened, including repeat views." />
            <Kpi index={2} label="Views per visitor" value={number(perVisitor)} trend={data.trend.filter((p) => p.visitors > 0).map((p) => p.views / p.visitors)} comparison={versus(perVisitor, perBefore)} explain="Higher means people look around more." />
            <Kpi index={3} label="From Instagram bio" value={number(data.instagram.visitors)} trend={data.trend.map((p) => p.instagram)} comparison={versus(data.instagram.visitors, data.instagramBefore?.visitors)} explain="Visitors who arrived through your /ig link." />
            <TimeChart type="line" className={`${styles.card} ${full ? styles.wide : ""}`} title="Visitors" unit="visitors" points={data.trend.map((p) => ({ day: p.day, value: p.visitors }))} />
            {full && (
                <>
                    <Donut className={`${styles.card} ${styles.side}`} title="Devices" unit="visitors" rows={data.devices} />
                    <TimeChart type="bar" className={styles.card} title="Page views" unit="views" points={data.trend.map((p) => ({ day: p.day, value: p.views }))} />
                    <BarList index={0} title="Pages" rows={data.pages} />
                    <BarList index={1} title="Referrers" rows={data.referrers} />
                    <BarList index={2} title="Countries" rows={countries} />
                    <BarList index={3} title="Browsers" rows={data.browsers} />
                    <BarList index={4} title="Operating systems" rows={data.systems} />
                    <BarList index={5} title="Routes" rows={data.routes} />
                </>
            )}
        </Section>
    );
}

async function Search({ view }: { view: View }) {
    const result = await getSearch(view.days);
    const full = view.tab === "search";
    const hint = "Google Search Console. How people find you on Google, ending 2 days ago.";
    if (result.error !== undefined) {
        return (
            <Section title="Google Search" hint={hint}>
                <ErrorState message={result.error} href={view.retry} />
            </Section>
        );
    }
    const { data } = result;
    const seen = data.total.impressions > 0;
    const range = `${shortDate(data.daily[0].day)} – ${shortDate(data.daily[data.daily.length - 1].day)}`;
    const metrics = (name: string): Column[] => [
        { key: "label", label: name },
        { key: "clicks", label: "Clicks" },
        { key: "impressions", label: "Impressions" },
        { key: "ctr", label: "Click rate", suffix: "%" },
        { key: "position", label: "Position" },
    ];
    const none = "Google hasn’t reported any rows for this period. Try 28 or 90 days.";
    return (
        <Section title="Google Search" hint={`${hint} ${range}.`} fresh={<Freshness at={result.fetchedAt} every="every 15 minutes" />}>
            <Kpi index={0} label="Clicks" value={number(data.total.clicks)} trend={data.daily.map((p) => p.clicks)} comparison={compare(data.total.clicks, data.before?.clicks, view.days)} explain="Times someone chose your site in Google results." />
            <Kpi index={1} label="Impressions" value={number(data.total.impressions)} trend={data.daily.map((p) => p.impressions)} comparison={compare(data.total.impressions, data.before?.impressions, view.days)} explain="Times your site appeared in results." />
            <Kpi index={2} label="Click rate" value={seen ? `${number(data.total.ctr * 100)}%` : "–"} trend={data.daily.flatMap((p) => (p.ctr === null ? [] : [p.ctr]))} comparison={compare(data.total.ctr * 100, data.before ? data.before.ctr * 100 : null, view.days)} explain="Share of appearances that became clicks." />
            <Kpi index={3} label="Average position" value={seen ? number(data.total.position) : "–"} trend={data.daily.flatMap((p) => (p.position === null ? [] : [-p.position]))} comparison={seen ? compare(data.total.position, data.before?.position, view.days, true) : { text: "No appearances in this period", tone: "flat" }} explain="Where you rank. Lower is better, and 1 is the top." />
            <TimeChart type="line" className={`${styles.card} ${full ? styles.wide : ""}`} title="Clicks" unit="clicks" points={data.daily.map((p) => ({ day: p.day, value: p.clicks }))} />
            {full && (
                <>
                    <Donut className={`${styles.card} ${styles.side}`} title="Impressions by device" unit="impressions" rows={data.devices.map((r) => ({ label: r.label, value: r.impressions }))} />
                    <TimeChart type="bar" className={styles.card} title="Impressions" unit="impressions" points={data.daily.map((p) => ({ day: p.day, value: p.impressions }))} />
                    <DataTable id="queries" title="Queries" columns={metrics("Query")} rows={data.queries} view={view} empty={none} />
                    <DataTable id="pages" title="Pages" columns={metrics("Page")} rows={data.pages} view={view} empty={none} />
                    <DataTable id="countries" title="Countries" columns={metrics("Country")} rows={data.countries} view={view} empty={none} />
                    <DataTable id="devices" title="Devices" columns={metrics("Device")} rows={data.devices} view={view} empty={none} />
                    <BarList index={0} className={styles.half} title="Often seen, rarely clicked" rows={data.opportunities} empty="No query has 10 or more impressions with a click rate under 3%." />
                    <BarList index={1} className={styles.half} title="On page two of Google" rows={data.striking} empty="No queries rank between positions 11 and 20." />
                    {data.sitemaps === null ? (
                        <ErrorState message="Search Console did not return your sitemaps." href={view.retry} />
                    ) : (
                        <DataTable
                            full
                            id="sitemaps"
                            title="Sitemaps"
                            columns={[
                                { key: "label", label: "Sitemap" },
                                { key: "lastRead", label: "Last read" },
                                { key: "errors", label: "Errors" },
                                { key: "warnings", label: "Warnings" },
                            ]}
                            rows={data.sitemaps}
                            view={view}
                            empty="No sitemap submitted. Add one in Search Console so Google can find your pages."
                        />
                    )}
                </>
            )}
        </Section>
    );
}

async function Behaviour({ view }: { view: View }) {
    const result = await getBehaviour();
    const hint = "Microsoft Clarity. How people used the site over the last 3 days.";
    if (result.error !== undefined) {
        return (
            <Section title="Behaviour" hint={hint}>
                <ErrorState message={result.error} href={view.retry} />
            </Section>
        );
    }
    const { data } = result;
    return (
        <Section title="Behaviour" hint={hint} fresh={<Freshness at={result.fetchedAt} every="every 6 hours" />}>
            {data.summary.map((item, index) => (
                <Kpi
                    key={item.label}
                    index={index}
                    className={styles.kpiThird}
                    label={item.label}
                    value={item.value === null ? "–" : `${number(item.value)}${item.suffix}`}
                    explain={item.value === null ? `Clarity did not report this. ${item.explain}` : item.explain}
                    comparison={{ text: "Last 3 days. Clarity provides no earlier period", tone: "flat" }}
                />
            ))}
            {data.details.length === 0 && (
                <div className={styles.card}>
                    <Empty>Clarity has no sessions yet. Data appears after visitors use the live site.</Empty>
                </div>
            )}
            {data.details.map((metric, index) => (
                <DataTable
                    key={metric.name}
                    id={`clarity-${index}`}
                    full={index === data.details.length - 1 && data.details.length % 2 === 1}
                    title={words(metric.name)}
                    columns={metric.columns.map((key) => ({ key, label: words(key) }))}
                    rows={metric.rows.map((row) =>
                        Object.fromEntries(
                            metric.columns.map((key) => {
                                const value = row[key] ?? null;
                                const numeric = typeof value === "string" && value.trim() !== "" && !Number.isNaN(Number(value));
                                return [key, numeric ? Number(value) : value];
                            }),
                        ),
                    )}
                    view={view}
                    empty="No rows yet."
                />
            ))}
            <div>
                <a href="https://clarity.microsoft.com/projects" target="_blank" rel="noreferrer" className={styles.button}>
                    Watch recordings and heatmaps in Clarity
                </a>
            </div>
        </Section>
    );
}

async function Speed({ strategy, view }: { strategy: Strategy; view: View }) {
    const result = await getSpeed(strategy);
    const title = `Speed on ${strategy}`;
    const hint = "PageSpeed Insights lab test of your home page.";
    if (result.error !== undefined) {
        return (
            <Section title={title} hint={hint}>
                <ErrorState message={result.error} href={view.retry} />
            </Section>
        );
    }
    const rate = (score: number | null): Compare =>
        score === null
            ? { text: "Not rated", tone: "flat" }
            : score >= 0.9
                ? { text: "● Good", tone: "good" }
                : score >= 0.5
                    ? { text: "◐ Needs work", tone: "warn" }
                    : { text: "○ Poor", tone: "bad" };
    return (
        <Section title={title} hint={hint} fresh={<Freshness at={result.fetchedAt} every="daily" />}>
            {result.data.map((item, index) => (
                <Kpi key={item.label} index={index} label={item.label} value={item.value ?? "–"} explain={item.explain} comparison={rate(item.score)} />
            ))}
        </Section>
    );
}

function Skeleton({ count = 4, chart = true }: { count?: number; chart?: boolean }) {
    return (
        <div role="status" className={styles.section}>
            <span className="sr-only">Loading data</span>
            <div className={`${styles.bone} ${styles.boneTitle}`} />
            <div className={styles.bento}>
                {Array.from({ length: count }, (_, n) => (
                    <div key={n} className={`${styles.bone} ${styles.kpi} ${styles.boneCard}`} />
                ))}
                {chart && <div className={`${styles.bone} ${styles.boneChart}`} />}
            </div>
        </div>
    );
}

const TITLES: Record<Tab, string> = {
    overview: "Overview",
    traffic: "Traffic",
    search: "Search",
    behaviour: "Behaviour",
    speed: "Speed",
};

export default async function InsightsPage({ searchParams }: { searchParams: Promise<{ days?: string; tab?: string; sort?: string }> }) {
    if (!verifySession((await cookies()).get(COOKIE)?.value)) redirect("/insights/login");
    const params = await searchParams;
    const days = RANGES.includes(Number(params.days)) ? Number(params.days) : 7;
    const tab = TABS.find((name) => name === params.tab) ?? "overview";
    const view: View = { tab, days, sort: params.sort ?? "", retry: `/insights?tab=${tab}&days=${days}` };
    const ranged = tab === "overview" || tab === "traffic" || tab === "search";
    const username = getUsername();
    return (
        <div className={styles.shell} data-ranged={ranged || undefined}>
            <Sidebar name={username} tab={tab} days={days} />
            <Navbar name={username} days={days} />
            <div className={styles.column}>
                <main id="main" tabIndex={-1} className={styles.main}>
                    <header className={styles.header}>
                        <h1 className={styles.title}>{TITLES[tab]}</h1>
                        {ranged && (
                            <nav aria-label="Date range" className={styles.ranges} style={{ "--active": RANGES.indexOf(days) } as CSSProperties}>
                                {RANGES.map((range) => (
                                    <Link key={range} href={`/insights?tab=${tab}&days=${range}`} prefetch={false} aria-current={days === range ? "page" : undefined} className={styles.range}>
                                        {range} days
                                    </Link>
                                ))}
                            </nav>
                        )}
                    </header>
                    <div key={`${tab}-${days}`} className={styles.page}>
                        {(tab === "overview" || tab === "traffic") && (
                            <Suspense fallback={<Skeleton />}>
                                <Traffic view={view} />
                            </Suspense>
                        )}
                        {(tab === "overview" || tab === "search") && (
                            <Suspense fallback={<Skeleton />}>
                                <Search view={view} />
                            </Suspense>
                        )}
                        {tab === "behaviour" && (
                            <Suspense fallback={<Skeleton count={6} chart={false} />}>
                                <Behaviour view={view} />
                            </Suspense>
                        )}
                        {tab === "speed" &&
                            (["mobile", "desktop"] as const).map((strategy) => (
                                <Suspense key={strategy} fallback={<Skeleton count={8} chart={false} />}>
                                    <Speed strategy={strategy} view={view} />
                                </Suspense>
                            ))}
                    </div>
                </main>
                <footer className={styles.footer}>
                    <p>Private insights. Data from Vercel, Google and Microsoft Clarity.</p>
                    <Link href="/">Back to the portfolio</Link>
                </footer>
            </div>
            <Motion />
        </div>
    );
}