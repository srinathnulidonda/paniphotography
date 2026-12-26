// src/app/insights/page.tsx
import type { Metadata } from "next";
import { cookies } from "next/headers";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import Navbar from "@/components/insights/Navbar/Navbar";
import Sidebar, { TABS, type Tab } from "@/components/insights/Sidebar/Sidebar";
import { getBehaviour, getSearch, getSpeed, getTraffic, type Row, type Strategy } from "@/lib/insights";
import { COOKIE, verifySession } from "@/lib/session";
import styles from "./insights.module.css";

export const maxDuration = 60;
export const metadata: Metadata = { title: "Insights", robots: { index: false, follow: false } };

type Cell = string | number | null;
type Record_ = Record<string, Cell>;
type Column = { key: string; label: string; suffix?: string };
type View = { tab: Tab; days: number; sort: string; retry: string };
type Point = { day: string; value: number };
type Compare = { text: string; tone: "good" | "bad" | "flat" };

const number = (value: number) => value.toLocaleString("en-IN", { maximumFractionDigits: 1 });
const shortDate = (day: string) =>
    new Date(`${day}T00:00:00Z`).toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "UTC" });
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
            <span aria-hidden className={styles.dot} />
            Fetched <time dateTime={at}>{stamp} IST</time>, refreshes {every}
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
            {children}
        </section>
    );
}

function ErrorState({ message, href }: { message: string; href: string }) {
    return (
        <div role="alert" className={styles.errorBox}>
            <h3 className={styles.subheading}>This data didn’t load</h3>
            <p>{message}</p>
            <a href={href} className={styles.button}>
                Try again
            </a>
        </div>
    );
}

function Empty({ children }: { children: ReactNode }) {
    return <p className={styles.empty}>{children}</p>;
}

function Sparkline({ values }: { values: number[] }) {
    if (values.length < 2) return null;
    const min = Math.min(...values);
    const range = Math.max(...values) - min || 1;
    const line = values.map((v, i) => `${(i / (values.length - 1)) * 100},${30 - ((v - min) / range) * 28}`).join(" ");
    return (
        <svg viewBox="0 0 100 32" preserveAspectRatio="none" className={styles.spark} aria-hidden="true">
            <polyline points={line} fill="none" stroke="currentColor" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
        </svg>
    );
}

function Kpi({ label, value, explain, comparison, trend = [] }: { label: string; value: string; explain: string; comparison: Compare; trend?: number[] }) {
    return (
        <article className={styles.kpi}>
            <h3 className={styles.kpiLabel}>{label}</h3>
            <p className={styles.kpiValue}>{value}</p>
            <Sparkline values={trend} />
            <p className={styles.delta} data-tone={comparison.tone}>
                {comparison.text}
            </p>
            <p className={styles.explain}>{explain}</p>
        </article>
    );
}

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
            value: slice.reduce((sum, p) => sum + p.value, 0),
        });
    }
    return { groups, weekly: size === 7 };
}

function Chart({ title, unit, points }: { title: string; unit: string; points: Point[] }) {
    const { groups, weekly } = bucket(points);
    const max = Math.max(...groups.map((g) => g.value), 0);
    const heading = `${title} by ${weekly ? "week" : "day"}`;
    if (max === 0) {
        return (
            <figure className={styles.panel}>
                <figcaption className={styles.subheading}>{heading}</figcaption>
                <Empty>No {unit} recorded in this period. Try a longer range or check back tomorrow.</Empty>
            </figure>
        );
    }
    const raw = max / 4;
    const power = 10 ** Math.floor(Math.log10(raw));
    const ratio = raw / power;
    const step = Math.max(1, (ratio <= 1 ? 1 : ratio <= 2 ? 2 : ratio <= 5 ? 5 : 10) * power);
    const top = step * 4;
    const x = (i: number) => ((i + 0.5) / groups.length) * 1000;
    const line = groups.map((g, i) => `${x(i)},${100 - (g.value / top) * 100}`).join(" ");
    const marks = [...new Set([0, Math.floor((groups.length - 1) / 2), groups.length - 1])];

    return (
        <figure className={styles.panel}>
            <figcaption className={styles.subheading}>{heading}</figcaption>
            <div className={styles.chart}>
                <div className={styles.yAxis} aria-hidden="true">
                    {[4, 3, 2, 1, 0].map((n) => (
                        <span key={n}>{number(step * n)}</span>
                    ))}
                </div>
                <div className={styles.plot}>
                    <div className={styles.grid} aria-hidden="true">
                        {[0, 1, 2, 3, 4].map((n) => (
                            <span key={n} />
                        ))}
                    </div>
                    <svg viewBox="0 0 1000 100" preserveAspectRatio="none" className={styles.svg} aria-hidden="true">
                        <polygon points={`${x(0)},100 ${line} ${x(groups.length - 1)},100`} className={styles.area} />
                        <polyline points={line} className={styles.line} vectorEffect="non-scaling-stroke" />
                    </svg>
                    <div className={styles.hits}>
                        {groups.map((g, i) => (
                            <span
                                key={g.key}
                                tabIndex={0}
                                role="img"
                                aria-label={`${g.label}: ${number(g.value)} ${unit}`}
                                className={styles.hit}
                                data-side={i < groups.length / 2 ? "start" : "end"}
                            >
                                <span className={styles.point} style={{ bottom: `${(g.value / top) * 100}%` }} />
                                <span className={styles.tooltip} aria-hidden="true">
                                    <b>
                                        {number(g.value)} {unit}
                                    </b>
                                    {g.label}
                                </span>
                            </span>
                        ))}
                    </div>
                </div>
                <div className={styles.xAxis} aria-hidden="true">
                    {marks.map((i) => (
                        <span key={i}>{shortDate(groups[i].key)}</span>
                    ))}
                </div>
            </div>
            <details className={styles.details}>
                <summary>View as a list</summary>
                <ul>
                    {groups.map((g) => (
                        <li key={g.key}>
                            <span>{g.label}</span>
                            <b>{number(g.value)}</b>
                        </li>
                    ))}
                </ul>
            </details>
        </figure>
    );
}

function BarList({ title, rows, empty = "Nothing recorded in this period yet." }: { title: string; rows: Row[]; empty?: string }) {
    const max = Math.max(...rows.map((row) => row.value), 1);
    return (
        <div className={styles.panel}>
            <h3 className={styles.subheading}>{title}</h3>
            {rows.length === 0 ? (
                <Empty>{empty}</Empty>
            ) : (
                <ul className={styles.bars}>
                    {rows.map((row, index) => (
                        <li key={`${row.label}-${index}`} className={styles.bar}>
                            <span aria-hidden className={styles.fill} style={{ width: `${(row.value / max) * 100}%` }} />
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

function DataTable({ id, title, columns, rows, view, empty }: { id: string; title: string; columns: Column[]; rows: Record_[]; view: View; empty: string }) {
    const [table, key, direction] = view.sort.split(":");
    const active = table === id && columns.some((c) => c.key === key) ? key : "";
    const sorted = [...rows].sort((a, b) => {
        if (!active) return 0;
        const left = a[active];
        const right = b[active];
        if (left === null) return 1;
        if (right === null) return -1;
        const order = typeof left === "number" && typeof right === "number" ? left - right : String(left).localeCompare(String(right));
        return direction === "asc" ? order : -order;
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
        <div className={`${styles.panel} ${styles.tableBox}`} id={id}>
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
                    <table className={styles.table} role="table">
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
            <div className={styles.kpis}>
                <Kpi label="Visitors" value={number(data.total.visitors)} trend={data.trend.map((p) => p.visitors)} comparison={versus(data.total.visitors, data.before?.visitors)} explain="People who came to your site." />
                <Kpi label="Page views" value={number(data.total.pageviews)} trend={data.trend.map((p) => p.views)} comparison={versus(data.total.pageviews, data.before?.pageviews)} explain="Total pages opened, including repeat views." />
                <Kpi label="Views per visitor" value={number(perVisitor)} trend={data.trend.filter((p) => p.visitors > 0).map((p) => p.views / p.visitors)} comparison={versus(perVisitor, perBefore)} explain="Higher means people look around more." />
                <Kpi label="From Instagram bio" value={number(data.instagram.visitors)} trend={data.trend.map((p) => p.instagram)} comparison={versus(data.instagram.visitors, data.instagramBefore?.visitors)} explain="Visitors who arrived through your /ig link." />
            </div>
            <Chart title="Visitors" unit="visitors" points={data.trend.map((p) => ({ day: p.day, value: p.visitors }))} />
            {full && (
                <>
                    <Chart title="Page views" unit="views" points={data.trend.map((p) => ({ day: p.day, value: p.views }))} />
                    <div className={styles.lists}>
                        <BarList title="Pages" rows={data.pages} />
                        <BarList title="Referrers" rows={data.referrers} />
                        <BarList title="Countries" rows={countries} />
                        <BarList title="Devices" rows={data.devices} />
                        <BarList title="Browsers" rows={data.browsers} />
                        <BarList title="Operating systems" rows={data.systems} />
                        <BarList title="Routes" rows={data.routes} />
                    </div>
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
            <div className={styles.kpis}>
                <Kpi label="Clicks" value={number(data.total.clicks)} trend={data.daily.map((p) => p.clicks)} comparison={compare(data.total.clicks, data.before?.clicks, view.days)} explain="Times someone chose your site in Google results." />
                <Kpi label="Impressions" value={number(data.total.impressions)} trend={data.daily.map((p) => p.impressions)} comparison={compare(data.total.impressions, data.before?.impressions, view.days)} explain="Times your site appeared in results." />
                <Kpi label="Click rate" value={seen ? `${number(data.total.ctr * 100)}%` : "–"} trend={data.daily.flatMap((p) => (p.ctr === null ? [] : [p.ctr]))} comparison={compare(data.total.ctr * 100, data.before ? data.before.ctr * 100 : null, view.days)} explain="Share of appearances that became clicks." />
                <Kpi label="Average position" value={seen ? number(data.total.position) : "–"} trend={data.daily.flatMap((p) => (p.position === null ? [] : [-p.position]))} comparison={seen ? compare(data.total.position, data.before?.position, view.days, true) : { text: "No appearances in this period", tone: "flat" }} explain="Where you rank. Lower is better, and 1 is the top." />
            </div>
            <Chart title="Clicks" unit="clicks" points={data.daily.map((p) => ({ day: p.day, value: p.clicks }))} />
            {full && (
                <>
                    <Chart title="Impressions" unit="impressions" points={data.daily.map((p) => ({ day: p.day, value: p.impressions }))} />
                    <DataTable id="queries" title="Queries" columns={metrics("Query")} rows={data.queries} view={view} empty={none} />
                    <DataTable id="pages" title="Pages" columns={metrics("Page")} rows={data.pages} view={view} empty={none} />
                    <DataTable id="countries" title="Countries" columns={metrics("Country")} rows={data.countries} view={view} empty={none} />
                    <DataTable id="devices" title="Devices" columns={metrics("Device")} rows={data.devices} view={view} empty={none} />
                    <div className={styles.lists}>
                        <BarList title="Often seen, rarely clicked" rows={data.opportunities} empty="No query has 10 or more impressions with a click rate under 3%." />
                        <BarList title="On page two of Google" rows={data.striking} empty="No queries rank between positions 11 and 20." />
                    </div>
                    {data.sitemaps === null ? (
                        <ErrorState message="Search Console did not return your sitemaps." href={view.retry} />
                    ) : (
                        <DataTable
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
            <div className={styles.kpis}>
                {data.summary.map((item) => (
                    <Kpi
                        key={item.label}
                        label={item.label}
                        value={item.value === null ? "–" : `${number(item.value)}${item.suffix}`}
                        explain={item.value === null ? `Clarity did not report this. ${item.explain}` : item.explain}
                        comparison={{ text: "Last 3 days. Clarity provides no earlier period", tone: "flat" }}
                    />
                ))}
            </div>
            {data.details.length === 0 && <Empty>Clarity has no sessions yet. Data appears after visitors use the live site.</Empty>}
            {data.details.map((metric, index) => (
                <DataTable
                    key={metric.name}
                    id={`clarity-${index}`}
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
            <a href="https://clarity.microsoft.com/projects" target="_blank" rel="noreferrer" className={styles.button}>
                Watch recordings and heatmaps in Clarity
            </a>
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
                    ? { text: "◐ Needs work", tone: "flat" }
                    : { text: "○ Poor", tone: "bad" };
    return (
        <Section title={title} hint={hint} fresh={<Freshness at={result.fetchedAt} every="daily" />}>
            <div className={styles.kpis}>
                {result.data.map((item) => (
                    <Kpi key={item.label} label={item.label} value={item.value ?? "–"} explain={item.explain} comparison={rate(item.score)} />
                ))}
            </div>
        </Section>
    );
}

function Skeleton() {
    return (
        <div role="status" className={styles.section}>
            <span className="sr-only">Loading data</span>
            <div className={`${styles.bone} ${styles.boneTitle}`} />
            <div className={styles.kpis}>
                {[0, 1, 2, 3].map((n) => (
                    <div key={n} className={`${styles.bone} ${styles.boneCard}`} />
                ))}
            </div>
            <div className={`${styles.bone} ${styles.boneChart}`} />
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
    const days = [28, 90].includes(Number(params.days)) ? Number(params.days) : 7;
    const tab = TABS.find((name) => name === params.tab) ?? "overview";
    const view: View = { tab, days, sort: params.sort ?? "", retry: `/insights?tab=${tab}&days=${days}` };
    const ranged = tab === "overview" || tab === "traffic" || tab === "search";

    return (
        <div className={styles.shell}>
            <Sidebar tab={tab} days={days} />
            <Navbar tab={tab} days={days} />
            <main id="main" tabIndex={-1} className={styles.main}>
                <header className={styles.header}>
                    <h1 className={styles.title}>{TITLES[tab]}</h1>
                    {ranged && (
                        <div className={styles.controls}>
                            <nav aria-label="Date range" className={styles.ranges}>
                                {[7, 28, 90].map((range) => (
                                    <Link key={range} href={`/insights?tab=${tab}&days=${range}`} prefetch={false} aria-current={days === range ? "page" : undefined} className={styles.range}>
                                        {range} days
                                    </Link>
                                ))}
                            </nav>
                            <a href={`/insights/export?days=${days}`} className={styles.button}>
                                Download CSV
                            </a>
                        </div>
                    )}
                </header>
                {(tab === "overview" || tab === "traffic") && (
                    <Suspense key={`traffic-${tab}-${days}`} fallback={<Skeleton />}>
                        <Traffic view={view} />
                    </Suspense>
                )}
                {(tab === "overview" || tab === "search") && (
                    <Suspense key={`search-${tab}-${days}`} fallback={<Skeleton />}>
                        <Search view={view} />
                    </Suspense>
                )}
                {tab === "behaviour" && (
                    <Suspense key="behaviour" fallback={<Skeleton />}>
                        <Behaviour view={view} />
                    </Suspense>
                )}
                {tab === "speed" &&
                    (["mobile", "desktop"] as const).map((strategy) => (
                        <Suspense key={strategy} fallback={<Skeleton />}>
                            <Speed strategy={strategy} view={view} />
                        </Suspense>
                    ))}
            </main>
        </div>
    );
}