// scripts/indexnow.mjs
import { createHash } from "node:crypto";
import { appendFile, readFile, writeFile } from "node:fs/promises";

const SITE = "https://paniphotography.vercel.app";
const HOST = new URL(SITE).host;
const KEY = "7f3a9c2e51b84d06a1e4c8b2f9d35e70";
const STATE = ".indexnow-state.json";
const force = process.env.FORCE === "true";
const dryRun = process.env.DRY_RUN === "true";

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function request(url, options = {}, attempts = 4) {
    for (let i = 1; ; i++) {
        try {
            const res = await fetch(url, { ...options, signal: AbortSignal.timeout(15000) });
            if (i === attempts || (res.status !== 429 && res.status < 500)) return res;
        } catch (error) {
            if (i === attempts) throw error;
        }
        await sleep(2 ** i * 1000);
    }
}

async function get(url) {
    const res = await request(url, { headers: { "cache-control": "no-cache" } });
    if (!res.ok) throw new Error(`${url} returned ${res.status}`);
    return { headers: res.headers, text: await res.text() };
}

function fingerprint(html) {
    const meta = html.match(
        /<title>[\s\S]*?<\/title>|<meta name="description"[^>]*>|<link rel="canonical"[^>]*>/g,
    );
    const data = html.match(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g);
    const alts = [...html.matchAll(/<img\b[^>]*?\salt="([^"]*)"/g)].map((match) => match[1]);
    const body = (html.split(/<body[^>]*>/)[1] ?? "")
        .replace(/<(script|style)[\s\S]*?<\/\1>/g, " ")
        .replace(/<[^>]+>/g, " ")
        .replace(/\s+/g, " ");
    return createHash("sha256").update(JSON.stringify([meta, data, alts, body])).digest("hex");
}

const keyFile = await get(`${SITE}/${KEY}.txt`);
if (keyFile.text.trim() !== KEY) throw new Error("Key file does not match");

const sitemap = await get(`${SITE}/sitemap.xml`);
const urls = [...sitemap.text.matchAll(/<loc>([^<]+)<\/loc>/g)]
    .map((match) => match[1].trim())
    .filter((url) => new URL(url).host === HOST);
if (!urls.length) throw new Error("Sitemap has no URLs");

const previous = await readFile(STATE, "utf8").then(JSON.parse).catch(() => ({}));
const current = {};

for (const url of urls) {
    const { headers, text } = await get(url);
    const noindex =
        /noindex/i.test(headers.get("x-robots-tag") ?? "") ||
        /<meta name="robots" content="[^"]*noindex/i.test(text);
    if (!noindex) current[url] = fingerprint(text);
}

const changed = Object.keys(current).filter((url) => force || previous[url] !== current[url]);
const removed = Object.keys(previous).filter((url) => !(url in current));
const urlList = [...changed, ...removed];

if (urlList.length && !dryRun) {
    const res = await request("https://api.indexnow.org/indexnow", {
        method: "POST",
        headers: { "content-type": "application/json; charset=utf-8" },
        body: JSON.stringify({ host: HOST, key: KEY, urlList }),
    });
    if (![200, 202].includes(res.status)) {
        throw new Error(`IndexNow returned ${res.status}: ${await res.text()}`);
    }
}

if (!dryRun) await writeFile(STATE, JSON.stringify(current));

const summary = urlList.length
    ? `${dryRun ? "Would submit" : "Submitted"}:\n${urlList.map((url) => `- ${url}`).join("\n")}`
    : "No page changes to submit.";
console.log(summary);
if (process.env.GITHUB_STEP_SUMMARY) await appendFile(process.env.GITHUB_STEP_SUMMARY, `${summary}\n`);