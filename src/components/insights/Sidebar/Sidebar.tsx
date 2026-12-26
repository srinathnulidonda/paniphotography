// src/components/insights/Sidebar/Sidebar.tsx
import Image from "next/image";
import Link from "next/link";
import { logout } from "@/app/insights/login/actions";
import ThemeToggle from "@/components/ui/ThemeToggle/ThemeToggle";
import { siteConfig } from "@/config/site";
import styles from "./Sidebar.module.css";

export const TABS = ["overview", "traffic", "search", "behaviour", "speed"] as const;
export type Tab = (typeof TABS)[number];

const PATHS: Record<Tab, string> = {
    overview: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",
    traffic: "M4 20V11M10 20V4M16 20v-6M22 20H2",
    search: "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM16 16l5 5",
    behaviour: "M5 3l14 8-6 2-3 6z",
    speed: "M13 2L4 14h7l-1 8 9-12h-7z",
};

export function NavIcon({ tab }: { tab: Tab }) {
    return (
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d={PATHS[tab]} />
        </svg>
    );
}

export default function Sidebar({ tab, days }: { tab: Tab; days: number }) {
    return (
        <aside className={styles.sidebar}>
            <Link href="/" className={styles.brand}>
                <Image src="/branding/logo.png" alt={siteConfig.name} width={1983} height={793} sizes="140px" className={styles.logo} />
            </Link>
            <nav aria-label="Insights sections" className={styles.nav}>
                {TABS.map((name) => (
                    <Link key={name} href={`/insights?tab=${name}&days=${days}`} prefetch={false} aria-current={tab === name ? "page" : undefined} className={styles.link}>
                        <NavIcon tab={name} />
                        {name}
                    </Link>
                ))}
            </nav>
            <div className={styles.footer}>
                <ThemeToggle className={styles.theme} />
                <form action={logout}>
                    <button type="submit" className={styles.logout}>
                        Sign out
                    </button>
                </form>
            </div>
        </aside>
    );
}