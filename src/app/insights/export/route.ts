// src/app/insights/export/route.ts
import { cookies } from "next/headers";
import { getSearch, getTraffic } from "@/lib/insights";
import { COOKIE, verifySession } from "@/lib/session";

type Value = string | number;

const cell = (value: Value) => {
    const text = typeof value === "string" ? value.replace(/^[=+\-@\t\r]/, "'$&") : String(value);
    return `"${text.replace(/"/g, '""')}"`;
};

export async function GET(request: Request) {
    if (!verifySession((await cookies()).get(COOKIE)?.value)) {
        return new Response("Authentication required", { status: 401 });
    }

    const requested = Number(new URL(request.url).searchParams.get("days"));
    const days = [28, 90].includes(requested) ? requested : 7;
    const [traffic, search] = await Promise.all([getTraffic(days), getSearch(days)]);
    if (traffic.error !== undefined && search.error !== undefined) {
        return new Response("No data available", { status: 502 });
    }

    const lines: Value[][] = [["Group", "Name", "Value", "Impressions", "CTR %", "Position"]];

    if (traffic.error === undefined) {
        const t = traffic.data;
        lines.push(["Fetched", "Traffic", traffic.fetchedAt]);
        if (days > 30) lines.push(["Note", "Traffic covers the last 30 days only", ""]);
        for (const p of t.trend) lines.push(["Daily visitors", p.day, p.visitors], ["Daily views", p.day, p.views]);
        const groups = { Pages: t.pages, Routes: t.routes, Referrers: t.referrers, Countries: t.countries, Devices: t.devices, Browsers: t.browsers, Systems: t.systems };
        for (const [group, rows] of Object.entries(groups)) for (const row of rows) lines.push([group, row.label, row.value]);
    } else lines.push(["Error", `Traffic: ${traffic.error}`, ""]);

    if (search.error === undefined) {
        const s = search.data;
        lines.push(["Fetched", "Search", search.fetchedAt]);
        const tables = { queries: s.queries, pages: s.pages, countries: s.countries, devices: s.devices };
        for (const [name, rows] of Object.entries(tables))
            for (const r of rows)
                lines.push([`Search ${name}`, r.label, r.clicks, r.impressions, Number(r.ctr.toFixed(2)), Number(r.position.toFixed(1))]);
    } else lines.push(["Error", `Search: ${search.error}`, ""]);

    const csv = "\uFEFF" + lines.map((line) => line.map(cell).join(",")).join("\r\n");
    return new Response(csv, {
        headers: {
            "Content-Type": "text/csv; charset=utf-8",
            "Content-Disposition": `attachment; filename="insights-${days}-days.csv"`,
        },
    });
}