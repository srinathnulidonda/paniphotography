// src/app/insights/login/page.tsx
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { siteConfig } from "@/config/site";
import { login } from "./actions";
import styles from "./login.module.css";

export const metadata: Metadata = { title: "Sign in to Insights", robots: { index: false, follow: false } };

const ERRORS: Record<string, string> = {
    invalid: "That password isn’t right. Please try again.",
    locked: "Too many attempts. Wait 15 minutes, then try again.",
    config: "Login isn’t set up. Add INSIGHTS_PASSWORD and an INSIGHTS_SESSION_SECRET of at least 32 characters.",
};

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string; next?: string }> }) {
    const { error, next } = await searchParams;
    const message = error ? ERRORS[error] : undefined;

    return (
        <main id="main" tabIndex={-1} className={styles.page}>
            <div className={styles.photo}>
                <Image src="/images/hero/hero.webp" alt="" fill preload sizes="(max-width: 899px) 100vw, 55vw" className={styles.image} />
            </div>
            <div className={styles.side}>
                <div className={`${styles.panel} enter`}>
                    <Image src="/branding/logo.png" alt={siteConfig.name} width={1983} height={793} sizes="140px" className={styles.logo} />
                    <h1 className={styles.title}>Behind the frame</h1>
                    <p className={styles.lead}>Sign in to see how your work is being found.</p>
                    <form action={login} className={styles.form}>
                        <input type="hidden" name="next" value={next ?? "/insights"} />
                        <input type="text" name="username" autoComplete="username" defaultValue="admin" readOnly tabIndex={-1} aria-hidden="true" className="sr-only" />
                        <label htmlFor="password" className={styles.label}>
                            Password
                        </label>
                        <input
                            id="password"
                            name="password"
                            type="password"
                            autoComplete="current-password"
                            required
                            className={styles.input}
                            aria-invalid={error === "invalid" || undefined}
                            aria-describedby={message ? "login-error" : undefined}
                        />
                        {message && (
                            <p id="login-error" role="alert" className={styles.error}>
                                {message}
                            </p>
                        )}
                        <button type="submit" className={styles.submit}>
                            Sign in
                        </button>
                    </form>
                    <Link href="/" className={styles.back}>
                        Back to the portfolio
                    </Link>
                </div>
            </div>
        </main>
    );
}