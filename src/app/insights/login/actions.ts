// src/app/insights/login/actions.ts
"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { checkPassword, COOKIE, createSession, isConfigured, MAX_AGE } from "@/lib/session";

const WINDOW = 15 * 60 * 1000;
const LIMIT = 5;
const attempts = new Map<string, { count: number; reset: number }>();

const options = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/insights",
} as const;

const safeNext = (value: string) =>
    value === "/insights" || value.startsWith("/insights?") ? value : "/insights";

export async function login(formData: FormData) {
    const next = safeNext(String(formData.get("next") ?? ""));
    const fail = (error: string): never => redirect(`/insights/login?error=${error}&next=${encodeURIComponent(next)}`);

    if (!isConfigured()) fail("config");

    const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
    const now = Date.now();
    const entry = attempts.get(ip);
    const record = entry && entry.reset > now ? entry : { count: 0, reset: now + WINDOW };
    if (record.count >= LIMIT) fail("locked");

    if (!checkPassword(String(formData.get("password") ?? ""))) {
        attempts.set(ip, { ...record, count: record.count + 1 });
        await new Promise((resolve) => setTimeout(resolve, 800));
        fail("invalid");
    }

    attempts.delete(ip);
    (await cookies()).set(COOKIE, createSession(), { ...options, maxAge: MAX_AGE });
    redirect(next);
}

export async function logout() {
    (await cookies()).set(COOKIE, "", { ...options, maxAge: 0 });
    redirect("/insights/login");
}