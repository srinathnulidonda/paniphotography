// src/components/ui/BackButton/BackButton.tsx
"use client";

import Link from "next/link";
import type { MouseEventHandler } from "react";
import styles from "./BackButton.module.css";

interface BackButtonProps {
  label: string;
  href?: string;
  onClick?: MouseEventHandler<HTMLElement>;
}

const Arrow = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M19 12H5M12 19l-7-7 7-7" />
  </svg>
);

export default function BackButton({ label, href, onClick }: BackButtonProps) {
  const content = (
    <>
      <span className={styles.box}>
        <Arrow />
      </span>
      <span className={styles.label}>{label}</span>
    </>
  );

  if (href) {
    return (
      <Link className={styles.back} href={href} onClick={onClick} draggable={false}>
        {content}
      </Link>
    );
  }
  return (
    <button className={styles.back} type="button" onClick={onClick}>
      {content}
    </button>
  );
}