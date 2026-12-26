// src/components/insights/Sidebar/Sidebar.tsx
import { cookies } from "next/headers";
import Link from "next/link";
import { SidebarFrame, UserMenu } from "@/components/insights/Navbar/Navbar";
import { siteConfig } from "@/config/site";
import styles from "./Sidebar.module.css";

export const TABS = ["overview", "traffic", "search", "behaviour", "speed"] as const;
export type Tab = (typeof TABS)[number];
const PATHS: Record<Tab, string> = {
    overview: "M4 4h6v8H4zM14 4h6v5h-6zM14 13h6v7h-6zM4 16h6v4H4z",
    traffic: "M4 4v16h16M7 15l4-4 3 3 5-6",
    search: "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM16 16l4 4",
    behaviour: "M5 4l15 6-6.5 2.5L11 19z",
    speed: "M4.5 18a9 9 0 1 1 15 0M12 13l4-4",
};
const ICONS = {
    stack: "M7 4h10M5 7.5h14M4 11h16v9H4zM9 15h6",
    analytics: "M5 20v-8M12 20V4M19 20v-11",
    experience: "M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z",
    chevron: "M9 6l6 6-6 6",
    switcher: "M8 9l4-4 4 4M8 15l4 4 4-4",
    external: "M14 4h6v6M20 4l-9 9M18 14v5H5V6h5",
    calendar: "M5 6h14v14H5zM5 10h14M9 4v4M15 4v4",
};
const GROUPS: { label: string; icon: keyof typeof ICONS; tabs: Tab[] }[] = [
    { label: "Analytics", icon: "analytics", tabs: ["overview", "traffic", "search"] },
    { label: "Experience", icon: "experience", tabs: ["behaviour", "speed"] },
];
const RANGES = [7, 28, 90];
const RANGED_TABS: Tab[] = ["overview", "traffic", "search"];
const LOGO = 'url("/branding/loadinglogo.png")';

function Svg({ path, className }: { path: string; className?: string }) {
    return (
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
            <path d={path} />
        </svg>
    );
}
export function NavIcon({ tab }: { tab: Tab }) {
    return <Svg path={PATHS[tab]} />;
}
function NavLink({ name, tab, days, className }: { name: Tab; tab: Tab; days: number; className: string }) {
    return (
        <Link href={`/insights?tab=${name}&days=${days}`} prefetch={false} aria-current={tab === name ? "page" : undefined} title={name.charAt(0).toUpperCase() + name.slice(1)} className={className}>
            <NavIcon tab={name} />
            <span className={styles.text}>{name}</span>
        </Link>
    );
}
function RangePicker({ tab, days }: { tab: Tab; days: number }) {
    return (
        <>
            <button type="button" popoverTarget="insights-range" className={styles.rangeButton} aria-label={`Date range: last ${days} days`}>
                <Svg path={ICONS.calendar} />
                {days}d
            </button>
            {/* The key remounts the menu after a selection, which closes it */}
            <div key={`${tab}-${days}`} id="insights-range" popover="auto" className={styles.rangeMenu}>
                <nav aria-label="Choose date range">
                    {RANGES.map((range) => (
                        <Link key={range} href={`/insights?tab=${tab}&days=${range}`} prefetch={false} aria-current={days === range ? "page" : undefined} className={styles.rangeOption}>
                            {range} days
                        </Link>
                    ))}
                </nav>
            </div>
        </>
    );
}
function Workspace() {
    return (
        <>
            <button type="button" popoverTarget="insights-workspace" className={styles.workspace} aria-label="Workspace menu">
                <span className={styles.logo} style={{ maskImage: LOGO, WebkitMaskImage: LOGO }} aria-hidden="true" />
                <span className={styles.meta}>
                    <b>{siteConfig.name}</b>
                    <small>Insights</small>
                </span>
                <Svg path={ICONS.switcher} className={styles.switcher} />
            </button>
            <div id="insights-workspace" popover="auto" role="dialog" aria-label="Workspace menu" className={styles.flyout}>
                <p className={styles.label}>Workspace</p>
                <Link href="/insights" className={styles.row}>
                    <Svg path={ICONS.stack} />
                    Insights dashboard
                </Link>
                <Link href="/" className={styles.row}>
                    <Svg path={ICONS.external} />
                    View portfolio
                </Link>
            </div>
        </>
    );
}
export default async function Sidebar({ name: user, tab, days }: { name: string; tab: Tab; days: number }) {
    const collapsed = (await cookies()).get("insights_sidebar")?.value === "collapsed";
    return (
        <>
            <SidebarFrame defaultCollapsed={collapsed} brand={<Workspace />} footer={<UserMenu name={user} days={days} placement="side" />}>
                <nav aria-label="Insights sections">
                    <div className={styles.compact}>
                        {TABS.map((name) => (
                            <NavLink key={name} name={name} tab={tab} days={days} className={styles.row} />
                        ))}
                    </div>
                    <div className={styles.full}>
                        {GROUPS.map((group) => (
                            <details key={group.label} open={group.tabs.includes(tab) ? true : undefined} className={styles.details}>
                                <summary className={styles.row}>
                                    <Svg path={ICONS[group.icon]} />
                                    <span>{group.label}</span>
                                    <Svg path={ICONS.chevron} className={styles.chevron} />
                                </summary>
                                <div className={styles.sub}>
                                    {group.tabs.map((name) => (
                                        <NavLink key={name} name={name} tab={tab} days={days} className={styles.row} />
                                    ))}
                                </div>
                            </details>
                        ))}
                    </div>
                </nav>
            </SidebarFrame>
            <nav aria-label="Insights sections" className={styles.tabs}>
                {TABS.map((name) => (
                    <NavLink key={name} name={name} tab={tab} days={days} className={styles.tab} />
                ))}
            </nav>
            {RANGED_TABS.includes(tab) && <RangePicker tab={tab} days={days} />}
        </>
    );
}