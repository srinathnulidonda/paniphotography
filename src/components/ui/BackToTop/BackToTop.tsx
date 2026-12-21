// src/components/ui/BackToTop/BackToTop.tsx
"use client";

import { useScrolledPast } from "@/hooks/useScrolledPast";
import { cn, scrollBehavior } from "@/lib/utils";
import styles from "./BackToTop.module.css";

export default function BackToTop() {
  const show = useScrolledPast(0.8);

  return (
    <button
      className={cn(styles.fab, show && styles.show)}
      type="button"
      aria-label="Back to top"
      inert={!show}
      onClick={() => window.scrollTo({ top: 0, behavior: scrollBehavior() })}
    >
      <svg
        className={styles.icon}
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M12 19V5M5 12l7-7 7 7" />
      </svg>
      <span className={styles.label} aria-hidden="true">
        Back to top
      </span>
    </button>
  );
}