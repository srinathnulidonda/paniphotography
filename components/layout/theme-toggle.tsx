// components/layout/theme-toggle.tsx
"use client";

import { useSyncExternalStore } from "react";

type Theme = "light" | "dark";

function subscribe(onChange: () => void) {
    const observer = new MutationObserver(onChange);
    observer.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ["data-theme"],
    });
    return () => observer.disconnect();
}

function getSnapshot(): Theme {
    const attr = document.documentElement.getAttribute("data-theme");
    if (attr === "light" || attr === "dark") return attr;
    return window.matchMedia("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light";
}

function getServerSnapshot(): Theme {
    return "light";
}

export function ThemeToggle({
    variant = "icon",
}: {
    variant?: "icon" | "menu";
}) {
    const theme = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
    const next: Theme = theme === "dark" ? "light" : "dark";

    const toggle = () => {
        document.documentElement.setAttribute("data-theme", next);
        try {
            localStorage.setItem("theme", next);
        } catch { }
    };

    const icon = (
        <svg
            viewBox="0 0 24 24"
            aria-hidden="true"
            className="size-5 flex-none fill-none stroke-current"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            {theme === "dark" ? (
                <>
                    <circle cx="12" cy="12" r="4" />
                    <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
                </>
            ) : (
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
            )}
        </svg>
    );

    if (variant === "menu") {
        return (
            <button
                type="button"
                onClick={toggle}
                className="flex h-9 items-center gap-2.5 rounded-xl pl-4 pr-7 text-[0.9rem] font-medium text-ink transition-colors hover:bg-surface"
            >
                {icon}
                {theme === "dark" ? "Light theme" : "Dark theme"}
            </button>
        );
    }

    return (
        <button
            type="button"
            aria-label={`Switch to ${next} theme`}
            onClick={toggle}
            className="hidden size-11 items-center justify-center rounded-full text-ink transition-colors hover:bg-surface md:inline-flex"
        >
            {icon}
        </button>
    );
}