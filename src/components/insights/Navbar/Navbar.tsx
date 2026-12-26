// src/components/insights/Navbar/Navbar.tsx
"use client";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState, useTransition, type ReactNode } from "react";
import { useFormStatus } from "react-dom";
import { logout } from "@/app/insights/login/actions";
import sidebarStyles from "@/components/insights/Sidebar/Sidebar.module.css";
import ThemeToggle from "@/components/ui/ThemeToggle/ThemeToggle";
import { siteConfig } from "@/config/site";
import styles from "./Navbar.module.css";

type Toast = { text: string; tone: "good" | "bad" | "busy"; id: number };
const ICONS = {
    download: "M12 4v11M7.5 10.5L12 15l4.5-4.5M5 20h14",
    refresh: "M20 11a8 8 0 1 0-2.3 6.3M20 5v6h-6",
    external: "M14 4h6v6M20 4l-9 9M18 14v5H5V6h5",
    signOut: "M10 4H5v16h5M15 8l4 4-4 4M19 12H9",
    panel: "M4 5h16v14H4zM9 5v14",
    switcher: "M8 9l4-4 4 4M8 15l4 4 4-4",
};
function Icon({ name }: { name: keyof typeof ICONS }) {
    return (
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d={ICONS[name]} />
        </svg>
    );
}
function Avatar({ name }: { name: string }) {
    return <span className={styles.avatar} aria-hidden="true">{name.charAt(0).toUpperCase()}</span>;
}
function Profile({ name }: { name: string }) {
    return (
        <>
            <Avatar name={name} />
            <span className={styles.meta}>
                <b>{name}</b>
                <small>Signed in</small>
            </span>
        </>
    );
}
function PendingButton({ className, busy, children }: { className: string; busy: string; children: ReactNode }) {
    const { pending } = useFormStatus();
    return (
        <button type="submit" className={className} disabled={pending} aria-busy={pending}>
            {pending ? <span>{busy}</span> : children}
        </button>
    );
}
export function SidebarFrame({ defaultCollapsed, brand, footer, children }: { defaultCollapsed: boolean; brand: ReactNode; footer: ReactNode; children: ReactNode }) {
    const id = useId();
    const [collapsed, setCollapsed] = useState(defaultCollapsed);
    const toggle = () => setCollapsed((value) => !value);
    useEffect(() => {
        document.cookie = `insights_sidebar=${collapsed ? "collapsed" : "expanded"}; path=/insights; max-age=31536000; samesite=lax`;
    }, [collapsed]);
    useEffect(() => {
        const onKey = (event: KeyboardEvent) => {
            if (event.key.toLowerCase() !== "b" || !(event.metaKey || event.ctrlKey) || event.repeat) return;
            if (!window.matchMedia("(min-width: 1024px) and (min-height: 500px)").matches) return;
            event.preventDefault();
            setCollapsed((value) => !value);
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, []);
    const label = collapsed ? "Expand sidebar" : "Collapse sidebar";
    return (
        <aside id={id} className={sidebarStyles.sidebar} data-collapsed={collapsed}>
            <div className={sidebarStyles.header}>{brand}</div>
            <div className={sidebarStyles.body}>{children}</div>
            <div className={sidebarStyles.footer}>{footer}</div>
            <button type="button" onClick={toggle} className={sidebarStyles.trigger} aria-label={label} aria-expanded={!collapsed} aria-controls={id} aria-keyshortcuts="Control+B Meta+B" title={`${label} (Ctrl or ⌘ + B)`}>
                <Icon name="panel" />
            </button>
            <button type="button" onClick={toggle} className={sidebarStyles.rail} tabIndex={-1} aria-hidden="true" title={label} />
        </aside>
    );
}
export function UserMenu({ name, days, placement }: { name: string; days: number; placement: "top" | "side" }) {
    const id = useId();
    const router = useRouter();
    const menu = useRef<HTMLDivElement>(null);
    const bubble = useRef<HTMLDivElement>(null);
    const requested = useRef(false);
    const [toast, setToast] = useState<Toast | null>(null);
    const [downloading, setDownloading] = useState(false);
    const [refreshing, startRefresh] = useTransition();
    const notify = (text: string, tone: Toast["tone"]) => setToast({ text, tone, id: Date.now() });
    const close = () => menu.current?.hidePopover();
    useEffect(() => {
        const node = bubble.current;
        if (!toast || !node) return;
        node.showPopover();
        const timer = toast.tone === "busy" ? undefined : setTimeout(() => setToast(null), 4000);
        return () => {
            clearTimeout(timer);
            node.hidePopover();
        };
    }, [toast]);
    useEffect(() => {
        if (refreshing || !requested.current) return;
        requested.current = false;
        setToast({ text: "Dashboard reloaded. Sources update on their own schedule.", tone: "good", id: Date.now() });
    }, [refreshing]);
    const refresh = () => {
        close();
        requested.current = true;
        notify("Refreshing…", "busy");
        startRefresh(() => router.refresh());
    };
    const download = async () => {
        close();
        setDownloading(true);
        notify("Preparing CSV…", "busy");
        try {
            const response = await fetch(`/insights/export?days=${days}`);
            if (!response.ok) {
                throw new Error(response.status === 401 ? "Your session expired. Sign in again." : "No data is available to export.");
            }
            const url = URL.createObjectURL(await response.blob());
            const anchor = document.createElement("a");
            anchor.href = url;
            anchor.download = `insights-${days}-days.csv`;
            anchor.click();
            setTimeout(() => URL.revokeObjectURL(url), 1000);
            notify("CSV downloaded", "good");
        } catch (error) {
            notify(error instanceof Error ? error.message : "Download failed. Try again.", "bad");
        } finally {
            setDownloading(false);
        }
    };
    return (
        <>
            <button type="button" popoverTarget={id} className={`${styles.trigger} ${styles[`${placement}Trigger`]}`} aria-label="Account menu">
                {placement === "side" ? (
                    <>
                        <Profile name={name} />
                        <span className={styles.switcher}>
                            <Icon name="switcher" />
                        </span>
                    </>
                ) : (
                    <Avatar name={name} />
                )}
            </button>
            <div ref={menu} id={id} popover="auto" role="dialog" aria-label="Account menu" className={`${styles.menu} ${styles[placement]}`}>
                <div className={styles.group} onClick={close}>
                    <ThemeToggle className={styles.theme} />
                </div>
                <div role="group" aria-label="Quick actions" className={styles.group}>
                    <button type="button" onClick={download} disabled={downloading} className={styles.item}>
                        <Icon name="download" />
                        {downloading ? "Preparing CSV…" : `Download CSV (${days} days)`}
                    </button>
                    <button type="button" onClick={refresh} disabled={refreshing} className={styles.item}>
                        <Icon name="refresh" />
                        {refreshing ? "Refreshing…" : "Refresh"}
                    </button>
                    <Link href="/" onClick={close} className={styles.item}>
                        <Icon name="external" />
                        View portfolio
                    </Link>
                </div>
                <form action={logout} className={styles.group}>
                    <PendingButton className={styles.item} busy="Signing out…">
                        <Icon name="signOut" />
                        Sign out
                    </PendingButton>
                </form>
            </div>
            <span role="status" className="sr-only">{toast?.text}</span>
            <div ref={bubble} popover="manual" className={styles.toast} data-tone={toast?.tone} aria-hidden="true">
                <span className={styles.mark}>{toast?.tone === "bad" ? "!" : toast?.tone === "good" ? "✓" : ""}</span>
                {toast?.text}
            </div>
        </>
    );
}
export default function Navbar({ name, days }: { name: string; days: number }) {
    return (
        <header className={styles.bar}>
            <Link href="/" className={styles.brand}>
                <Image src="/branding/logo.png" alt={siteConfig.name} width={1983} height={793} sizes="90px" loading="eager" className={styles.logo} />
            </Link>
            <UserMenu name={name} days={days} placement="top" />
        </header>
    );
}