// src/lib/session.ts
import { createHash, createHmac, timingSafeEqual } from "node:crypto";

export const COOKIE = "insights_session";
export const MAX_AGE = 60 * 60 * 24 * 7;

export const getUsername = () => process.env.INSIGHTS_USERNAME?.trim() || "Admin";

function key() {
    const password = process.env.INSIGHTS_PASSWORD;
    const secret = process.env.INSIGHTS_SESSION_SECRET;
    if (!password || !secret || secret.length < 32) return null;
    return `${secret}:${getUsername()}:${password}`;
}

const sign = (value: string, secret: string) => createHmac("sha256", secret).update(value).digest("base64url");
const digest = (value: string) => createHash("sha256").update(value).digest();
const matches = (a: string, b: string) => timingSafeEqual(digest(a), digest(b));

export const isConfigured = () => key() !== null;

export function checkPassword(password: string) {
    if (!isConfigured()) return false;
    return matches(password, process.env.INSIGHTS_PASSWORD!);
}

export function createSession() {
    const secret = key();
    if (!secret) throw new Error("Insights login is not configured.");
    const expires = String(Math.floor(Date.now() / 1000) + MAX_AGE);
    return `${expires}.${sign(expires, secret)}`;
}

export function verifySession(token?: string) {
    const secret = key();
    if (!secret || !token) return false;
    const [expires, signature, extra] = token.split(".");
    if (!expires || !signature || extra !== undefined) return false;
    if (!(Number(expires) > Date.now() / 1000)) return false;
    return matches(signature, sign(expires, secret));
}