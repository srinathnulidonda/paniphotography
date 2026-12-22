// src/components/ui/ThemeToggle/ThemeToggle.tsx
"use client";

import { useId, useRef } from "react";
import { THEME_KEY } from "@/config/site";
import styles from "./ThemeToggle.module.css";

const REVEAL_MS = 800;
const EASE_OUT = "cubic-bezier(.22,1,.36,1)";

interface TransitionLike {
  ready: Promise<void>;
}

type TransitionDocument = {
  startViewTransition?: (update: () => void) => TransitionLike;
};

export default function ThemeToggle({ className }: { className?: string }) {
  const ref = useRef<HTMLButtonElement>(null);
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, "");

  const toggle = () => {
    const root = document.documentElement;
    const current =
      root.dataset.theme ||
      (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    const next = current === "dark" ? "light" : "dark";
    const apply = () => {
      root.dataset.theme = next;
    };
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch { }
    const doc = document as unknown as TransitionDocument;
    const button = ref.current;
    if (
      !button ||
      !doc.startViewTransition ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      apply();
      return;
    }
    const rect = button.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    const radius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y),
    );
    doc.startViewTransition(apply).ready.then(
      () => {
        root.animate(
          {
            clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`],
          },
          {
            duration: REVEAL_MS,
            easing: EASE_OUT,
            pseudoElement: "::view-transition-new(root)",
          },
        );
      },
      () => { },
    );
  };

  return (
    <button
      ref={ref}
      className={className}
      type="button"
      aria-label="Switch light or dark theme"
      onClick={toggle}
      data-ripple
    >
      <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true">
        <mask id={id} maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24">
          <rect width="24" height="24" fill="#fff" />
          <circle className={styles.cut} cx="12" cy="12" r="6" fill="#000" />
        </mask>
        <g mask={`url(#${id})`}>
          <circle className={styles.disc} cx="12" cy="12" r="5" fill="currentColor" />
        </g>
        <path
          className={styles.rays}
          d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M18.7 18.7l-1.4-1.4M5.3 18.7l1.4-1.4M18.7 5.3l-1.4 1.4"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
    </button>
  );
}