// src/lib/insights.ts
import "server-only";
import { createSign } from "node:crypto";
import { unstable_cache } from "next/cache";

export type Result<T> = { data: T; fetchedAt: string; error?: never } | { data?: never; fetchedAt?: never; error: string };
export type Row = { label: string; value: number; note?: string };
export type Strategy = "mobile" | "desktop";

const DAY = 86_400_000;

function env(name: string) {
    const value = process.env[name];
    if (!value) throw new Error(`Add ${name} to your environment variables.`);
    return value;
}

async function json<T>(url: string, init: RequestInit, timeout = 10_000): Promise<T> {
    const response = await fetch(url, { ...init, cache: "no-store", signal: AbortSignal.timeout(timeout) });
    if (!response.ok) {
        const body = await response.json().catch(() => null);
        const detail = body?.error?.message ?? body?.error_description ?? "";
        throw new Error(`${new URL(url).hostname} returned ${response.status}. ${detail}`.trim());
    }
    return response.json();
}

function cached<A extends unknown[], T>(key: string, revalidate: number, load: (...args: A) => Promise<T>) {
    return unstable_cache(
        async (...args: A) => ({ data: await load(...args), fetchedAt: new Date().toISOString() }),
        ["insights-v2", key],
        { revalidate },
    );
}

async function safe<T>(load: () => Promise<{ data: T; fetchedAt: string }>): Promise<Result<T>> {
    try {
        return await load();
    } catch (error) {
        return { error: error instanceof Error ? error.message : "Could not load data." };
    }
}

async function googleToken() {
    const now = Math.floor(Date.now() / 1000);
    const encode = (value: object) => Buffer.from(JSON.stringify(value)).toString("base64url");
    const unsigned = `${encode({ alg: "RS256", typ: "JWT" })}.${encode({
        iss: env("GOOGLE_CLIENT_EMAIL"),
        scope: "https://www.googleapis.com/auth/webmasters.readonly",
        aud: "https://oauth2.googleapis.com/token",
        iat: now,
        exp: now + 3600,
    })}`;
    const signature = createSign("RSA-SHA256")
        .update(unsigned)
        .sign(env("GOOGLE_PRIVATE_KEY").replace(/\\n/g, "\n"), "base64url");
    const { access_token } = await json<{ access_token: string }>("https://oauth2.googleapis.com/token", {
        method: "POST",
        body: new URLSearchParams({
            grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
            assertion: `${unsigned}.${signature}`,
        }),
    });
    return access_token;
}

type SearchRow = { keys?: string[]; clicks: number; impressions: number; ctr: number; position: number };
type Sitemap = { path: string; lastDownloaded?: string; errors?: string; warnings?: string };

const loadSearch = cached("search", 900, async (days: number) => {
    const token = await googleToken();
    const site = encodeURIComponent(env("GSC_SITE_URL"));
    const date = (ago: number) => new Date(Date.now() - (ago + 2) * DAY).toISOString().slice(0, 10);
    const query = async (dimensions: string[], rowLimit = 10, offset = 0) => {
        const result = await json<{ rows?: SearchRow[] }>(
            `https://www.googleapis.com/webmasters/v3/sites/${site}/searchAnalytics/query`,
            {
                method: "POST",
                headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
                body: JSON.stringify({ startDate: date(offset + days - 1), endDate: date(offset), dimensions, rowLimit, dataState: "all" }),
            },
        );
        return result.rows ?? [];
    };

    const [totals, before, queries, pages] = await Promise.all([
        query([]),
        query([], 1, days),
        query(["query"], 250),
        query(["page"], 50),
    ]);
    const [daily, countries, devices, sitemaps] = await Promise.all([
        query(["date"], 100),
        query(["country"], 25),
        query(["device"]),
        json<{ sitemap?: Sitemap[] }>(`https://www.googleapis.com/webmasters/v3/sites/${site}/sitemaps`, {
            headers: { Authorization: `Bearer ${token}` },
        })
            .then((result) => result.sitemap ?? [])
            .catch(() => null),
    ]);

    const table = (rows: SearchRow[], label: (key: string) => string) =>
        rows.map((row) => ({
            label: label(row.keys?.[0] ?? ""),
            clicks: row.clicks,
            impressions: row.impressions,
            ctr: row.ctr * 100,
            position: row.position,
        }));
    const byImpressions = (match: (row: SearchRow) => boolean): Row[] =>
        queries
            .filter(match)
            .sort((a, b) => b.impressions - a.impressions)
            .slice(0, 8)
            .map((row) => ({ label: row.keys?.[0] ?? "", value: row.impressions, note: `position ${row.position.toFixed(1)}` }));

    return {
        total: totals[0] ?? { clicks: 0, impressions: 0, ctr: 0, position: 0 },
        before: before[0] ?? null,
        daily: Array.from({ length: days }, (_, index) => {
            const day = date(days - 1 - index);
            const row = daily.find((item) => item.keys?.[0] === day);
            return {
                day,
                clicks: row?.clicks ?? 0,
                impressions: row?.impressions ?? 0,
                ctr: row ? row.ctr * 100 : null,
                position: row?.position ?? null,
            };
        }),
        queries: table(queries.slice(0, 50), (key) => key),
        pages: table(pages, (key) => new URL(key || "/", "https://x").pathname),
        countries: table(countries, (key) => key.toUpperCase()),
        devices: table(devices, (key) => key.charAt(0) + key.slice(1).toLowerCase()),
        opportunities: byImpressions((row) => row.ctr < 0.03 && row.impressions >= 10),
        striking: byImpressions((row) => row.position > 10 && row.position <= 20),
        sitemaps:
            sitemaps?.map((map) => ({
                label: map.path,
                lastRead: map.lastDownloaded?.slice(0, 10) ?? null,
                errors: Number(map.errors ?? 0),
                warnings: Number(map.warnings ?? 0),
            })) ?? null,
    };
});

type Visit = { pageviews: number; visitors: number; timestamp?: string;[key: string]: string | number | undefined };

const loadTraffic = cached("traffic", 600, async (days: number) => {
    const until = Math.ceil(Date.now() / 3_600_000) * 3_600_000;
    const base = {
        projectId: env("INSIGHTS_PROJECT_ID"),
        since: new Date(until - days * DAY).toISOString(),
        until: new Date(until).toISOString(),
        filter: "requestPath ne '/insights' and requestPath ne '/insights/login'",
        ...(process.env.INSIGHTS_TEAM_SLUG ? { slug: process.env.INSIGHTS_TEAM_SLUG } : {}),
    };
    const headers = { Authorization: `Bearer ${env("INSIGHTS_VERCEL_TOKEN")}` };
    const get = async <T>(path: "count" | "aggregate", extra: Record<string, string> = {}) =>
        (
            await json<{ data: T }>(
                `https://api.vercel.com/v1/query/web-analytics/visits/${path}?${new URLSearchParams({ ...base, ...extra })}`,
                { headers },
            )
        ).data;
    const top = async (by: string, fallback: string): Promise<Row[]> =>
        (await get<Visit[]>("aggregate", { by, limit: "8" }))
            .map((row) => ({ label: String(row[by] || fallback), value: row.visitors }))
            .sort((a, b) => b.value - a.value);
    const instagramFilter = { filter: "requestPath eq '/ig'" };
    const previous = { since: new Date(until - 2 * days * DAY).toISOString(), until: base.since };

    const [total, daily, pages, routes, referrers, countries, devices, browsers, systems, instagram, instagramDaily, before, instagramBefore] =
        await Promise.all([
            get<Visit>("count"),
            get<Visit[]>("aggregate", { by: "day", limit: "100" }),
            top("requestPath", "Unknown"),
            top("route", "Unknown"),
            top("referrerHostname", "Direct"),
            top("country", "Unknown"),
            top("deviceType", "Unknown"),
            top("browserName", "Unknown"),
            top("osName", "Unknown"),
            get<Visit>("count", instagramFilter),
            get<Visit[]>("aggregate", { by: "day", limit: "100", ...instagramFilter }),
            days === 7 ? get<Visit>("count", previous) : null,
            days === 7 ? get<Visit>("count", { ...previous, ...instagramFilter }) : null,
        ]);

    const find = (rows: Visit[], day: string) => rows.find((row) => row.timestamp?.startsWith(day));
    const trend = Array.from({ length: days }, (_, index) => {
        const day = new Date(until - (days - 1 - index) * DAY).toISOString().slice(0, 10);
        return {
            day,
            views: find(daily, day)?.pageviews ?? 0,
            visitors: find(daily, day)?.visitors ?? 0,
            instagram: find(instagramDaily, day)?.visitors ?? 0,
        };
    });

    return { days, total, before, instagram, instagramBefore, trend, pages, routes, referrers, countries, devices, browsers, systems };
});

type Metric = { metricName: string; information?: Record<string, string | number | null>[] };

const loadBehaviour = cached("behaviour", 21_600, async () => {
    const metrics = await json<Metric[]>("https://www.clarity.ms/export-data/api/v1/project-live-insights?numOfDays=3", {
        headers: { Authorization: `Bearer ${env("CLARITY_API_TOKEN")}` },
    });
    const read = (name: string, key: string) => {
        const metric = metrics.find((m) => m.metricName.replace(/\s/g, "").toLowerCase().includes(name));
        const value = metric?.information?.[0]?.[key];
        return value === undefined || value === null || Number.isNaN(Number(value)) ? null : Number(value);
    };
    return {
        summary: [
            { label: "Sessions", value: read("traffic", "totalSessionCount"), suffix: "", explain: "Visits Clarity recorded." },
            { label: "Scroll depth", value: read("scrolldepth", "averageScrollDepth"), suffix: "%", explain: "How far down the page people get, on average." },
            { label: "Active time", value: read("engagementtime", "activeTime"), suffix: " s", explain: "Time people spent actively using the page." },
            { label: "Rage clicks", value: read("rageclick", "sessionsWithMetricPercentage"), suffix: "%", explain: "Sessions with rapid repeated clicks, often a sign of frustration." },
            { label: "Dead clicks", value: read("deadclick", "sessionsWithMetricPercentage"), suffix: "%", explain: "Sessions where a click did nothing." },
            { label: "Script errors", value: read("scripterror", "sessionsWithMetricPercentage"), suffix: "%", explain: "Sessions that hit a code error." },
        ],
        details: metrics
            .map((metric) => ({
                name: metric.metricName,
                columns: Object.keys(metric.information?.[0] ?? {}),
                rows: metric.information ?? [],
            }))
            .filter((metric) => metric.columns.length > 0),
    };
});

const loadSpeed = cached("speed", 86_400, async (strategy: Strategy) => {
    const params = new URLSearchParams({
        url: "https://paniphotography.vercel.app/",
        key: env("PAGESPEED_API_KEY"),
        strategy,
    });
    for (const category of ["performance", "accessibility", "best-practices", "seo"]) params.append("category", category);
    const { lighthouseResult } = await json<{
        lighthouseResult: {
            categories: Record<string, { score: number | null }>;
            audits: Record<string, { displayValue?: string; score?: number | null }>;
        };
    }>(`https://www.googleapis.com/pagespeedonline/v5/runPagespeed?${params}`, {}, 55_000);

    const score = (label: string, id: string, explain: string) => {
        const raw = lighthouseResult.categories[id]?.score;
        return { label, explain, value: raw == null ? null : String(Math.round(raw * 100)), score: raw ?? null };
    };
    const audit = (label: string, id: string, explain: string) => ({
        label,
        explain,
        value: lighthouseResult.audits[id]?.displayValue ?? null,
        score: lighthouseResult.audits[id]?.score ?? null,
    });

    return [
        score("Performance", "performance", "How fast the home page loads, out of 100."),
        score("Accessibility", "accessibility", "How usable the page is for everyone, out of 100."),
        score("Best practices", "best-practices", "General code and security health, out of 100."),
        score("SEO", "seo", "How readable the page is to search engines, out of 100."),
        audit("Largest paint", "largest-contentful-paint", "When the biggest element appears. Good is 2.5 s or less."),
        audit("Layout shift", "cumulative-layout-shift", "How much the page jumps around. Good is 0.1 or less."),
        audit("Blocking time", "total-blocking-time", "How long the page ignores input while loading. Good is 200 ms or less."),
        audit("First paint", "first-contentful-paint", "When something first appears. Good is 1.8 s or less."),
    ];
});

export const getSearch = (days: number) => safe(() => loadSearch(days));
export const getTraffic = (days: number) => safe(() => loadTraffic(Math.min(days, 30)));
export const getBehaviour = () => safe(() => loadBehaviour());
export const getSpeed = (strategy: Strategy) => safe(() => loadSpeed(strategy));