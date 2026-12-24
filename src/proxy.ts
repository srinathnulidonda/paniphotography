// src/proxy.ts
import { NextResponse, type NextRequest } from "next/server";

const HOST = "paniphotography.vercel.app";
const env = process.env.VERCEL_ENV;
const dev = process.env.NODE_ENV !== "production";
const live = env === "preview" ? " https://vercel.live" : "";

const CSP = [
    "default-src 'self'",
    `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ""}${live}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self'",
    `connect-src 'self'${dev ? " ws:" : ""}${live}`,
    `frame-src 'self'${live}`,
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
].join("; ");

export function proxy(request: NextRequest) {
    if (env === "production" && request.headers.get("host") !== HOST) {
        const { pathname, search } = request.nextUrl;
        return NextResponse.redirect(new URL(`${pathname}${search}`, `https://${HOST}`), 308);
    }
    const response = NextResponse.next();
    const headers = response.headers;
    headers.set("Content-Security-Policy", CSP);
    headers.set("Strict-Transport-Security", "max-age=63072000; includeSubDomains; preload");
    headers.set("X-Content-Type-Options", "nosniff");
    headers.set("X-Frame-Options", "DENY");
    headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
    headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
    headers.set("Cross-Origin-Opener-Policy", "same-origin");
    if (env && env !== "production") headers.set("X-Robots-Tag", "noindex");
    return response;
}