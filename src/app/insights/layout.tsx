// src/app/insights/layout.tsx
import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./tokens.css";

export const metadata: Metadata = { title: "Insights", robots: { index: false, follow: false } };
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", interactiveWidget: "resizes-content" };

export default function InsightsLayout({ children }: { children: ReactNode }) {
    return <div className="insights">{children}</div>;
}