// src/components/insights/Navbar/Navbar.tsx
import Image from "next/image";
import Link from "next/link";
import { logout } from "@/app/insights/login/actions";
import { NavIcon, TABS, type Tab } from "@/components/insights/Sidebar/Sidebar";
import ThemeToggle from "@/components/ui/ThemeToggle/ThemeToggle";
import { siteConfig } from "@/config/site";
import styles from "./Navbar.module.css";

export default function Navbar({ tab, days }: { tab: Tab; days: number }) {
    return (
        <>
            <header className={styles.top}>
                <Link href="/" className={styles.brand}>
                    <Image src="/branding/logo.png" alt={siteConfig.name} width={1983} height={793} sizes="110px" className={styles.logo} />
                </Link>
                <div className={styles.actions}>
                    <ThemeToggle className={styles.theme} />
                    <form action={logout}>
                        <button type="submit" className={styles.logout}>
                            Sign out
                        </button>
                    </form>
                </div>
            </header>
            <nav aria-label="Insights sections" className={styles.bottom}>
                {TABS.map((name) => (
                    <Link key={name} href={`/insights?tab=${name}&days=${days}`} prefetch={false} aria-current={tab === name ? "page" : undefined} className={styles.link}>
                        <NavIcon tab={name} />
                        <span>{name}</span>
                    </Link>
                ))}
            </nav>
        </>
    );
}