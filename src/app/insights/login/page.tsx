// src/app/insights/login/page.tsx
import Image from "next/image";
import Link from "next/link";
import { siteConfig } from "@/config/site";
import { isConfigured } from "@/lib/session";
import LoginForm from "./LoginForm";
import styles from "./login.module.css";

const ERRORS: Record<string, string> = {
    invalid: "That password isn’t right. Please try again.",
    locked: "Too many attempts. Wait 15 minutes, then try again.",
};

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string; next?: string }> }) {
    const { error, next } = await searchParams;
    const configured = isConfigured();
    return (
        <main id="main" tabIndex={-1} className={styles.page}>
            <div className={styles.panel}>
                <h1 className="sr-only">Sign in to Insights</h1>
                <Image src="/branding/logo.png" alt={siteConfig.name} width={1983} height={793} sizes="140px" preload className={styles.logo} />
                {configured ? (
                    <LoginForm next={next ?? "/insights"} message={error ? ERRORS[error] : undefined} invalid={error === "invalid"} />
                ) : (
                    <div role="alert" className={styles.error}>
                        <span aria-hidden="true" className={styles.errorIcon}>!</span>
                        <p>Login isn’t configured. Add INSIGHTS_PASSWORD and an INSIGHTS_SESSION_SECRET of at least 32 characters.</p>
                    </div>
                )}
            </div>
            <Link href="/" className={styles.back}>
                <span aria-hidden="true">←</span>
                Back to the portfolio
            </Link>
        </main>
    );
}