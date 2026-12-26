// src/proxy.ts
import { NextResponse, type NextRequest } from "next/server";
import { COOKIE, verifySession } from "@/lib/session";

const HOST = "paniphotography.vercel.app";
const env = process.env.VERCEL_ENV;
const dev = process.env.NODE_ENV !== "production";
const live = env === "preview" ? " https://vercel.live" : "";
const debug = dev ? " 'unsafe-eval' https://va.vercel-scripts.com" : "";

const policy = (clarity = "", bing = "") =>
    [
        "default-src 'self'",
        `script-src 'self' 'unsafe-inline'${debug}${live}${clarity}`,
        "style-src 'self' 'unsafe-inline'",
        `img-src 'self' data: blob:${clarity}${bing}`,
        "font-src 'self'",
        `connect-src 'self'${dev ? " ws:" : ""}${live}${clarity}${bing}`,
        `frame-src 'self'${live}`,
        "object-src 'none'",
        "base-uri 'self'",
        "form-action 'self'",
        "frame-ancestors 'none'",
    ].join("; ");

const CSP = policy(" https://*.clarity.ms", " https://c.bing.com");
const PRIVATE_CSP = policy();

function route(request: NextRequest) {
    const { pathname, search } = request.nextUrl;
    const isPrivate = pathname === "/insights" || pathname.startsWith("/insights/");
    if (!isPrivate) return NextResponse.next();

    const signedIn = verifySession(request.cookies.get(COOKIE)?.value);
    if (pathname === "/insights/login") {
        return signedIn && request.method === "GET"
            ? NextResponse.redirect(new URL("/insights", request.url), 303)
            : NextResponse.next();
    }
    if (signedIn) return NextResponse.next();
    if (pathname === "/insights/export") return new NextResponse("Authentication required", { status: 401 });

    const login = new URL("/insights/login", request.url);
    login.searchParams.set("next", `${pathname}${search}`);
    return NextResponse.redirect(login, 303);
}

export function proxy(request: NextRequest) {
    if (env === "production" && request.headers.get("host") !== HOST) {
        const { pathname, search } = request.nextUrl;
        return NextResponse.redirect(new URL(`${pathname}${search}`, `https://${HOST}`), 308);
    }

    const path = request.nextUrl.pathname;
    const isPrivate = path === "/insights" || path.startsWith("/insights/");
    const response = route(request);

    const headers = response.headers;
    headers.set("Content-Security-Policy", isPrivate ? PRIVATE_CSP : CSP);
    headers.set("Strict-Transport-Security", "max-age=63072000; includeSubDomains; preload");
    headers.set("X-Content-Type-Options", "nosniff");
    headers.set("X-Frame-Options", "DENY");
    headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
    headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
    headers.set("Cross-Origin-Opener-Policy", "same-origin");
    if (isPrivate) headers.set("Cache-Control", "private, no-store");
    if (isPrivate || (env && env !== "production")) headers.set("X-Robots-Tag", "noindex, nofollow");
    return response;
}

export const config = { matcher: ["/((?!_next/static|_next/image).*)"] };