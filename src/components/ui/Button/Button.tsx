// src/components/ui/Button/Button.tsx
"use client";
import Link from "next/link";
import type { MouseEvent, ReactNode } from "react";
import { cn } from "@/lib/utils";
import styles from "./Button.module.css";

interface ButtonProps {
  variant?: "primary" | "secondary" | "ghost";
  size?: "default" | "large" | "hero";
  onDark?: boolean;
  fullWidth?: boolean;
  href?: string;
  external?: boolean;
  type?: "button" | "submit";
  disabled?: boolean;
  loading?: boolean;
  loadingText?: string;
  onClick?: (event: MouseEvent<HTMLElement>) => void;
  className?: string;
  rollText?: string;
  icon?: ReactNode;
  children: ReactNode;
}

const isInternal = (href: string) => href.startsWith("/") && !href.startsWith("//");

export default function Button({
  variant = "primary",
  size = "default",
  onDark = false,
  fullWidth = false,
  href,
  external = false,
  type = "button",
  disabled = false,
  loading = false,
  loadingText,
  onClick,
  className,
  rollText,
  icon,
  children,
}: ButtonProps) {
  const blocked = disabled || loading;
  const rolling = Boolean(rollText) && !loading;
  const classes = cn(
    styles.btn,
    styles[variant],
    onDark && styles.onDark,
    size !== "default" && styles[size],
    fullWidth && styles.block,
    rolling && styles.rollable,
    disabled && styles.disabled,
    loading && styles.loading,
    className,
  );
  const label = loading && loadingText ? loadingText : children;

  const content = (
    <>
      {loading && <span className={styles.spinner} aria-hidden="true" />}
      {rolling ? (
        <span className={styles.roll}>
          <span className={styles.rollFront}>{label}</span>
          <span className={styles.rollBack} aria-hidden="true">
            {rollText}
          </span>
        </span>
      ) : (
        label
      )}
      {icon && !loading && (
        <span className={styles.icon} aria-hidden="true">
          {icon}
        </span>
      )}
      {external && <span className="sr-only">(opens in a new tab)</span>}
    </>
  );

  const handleClick = (event: MouseEvent<HTMLElement>) => {
    if (blocked) {
      event.preventDefault();
      return;
    }
    onClick?.(event);
  };

  if (href) {
    const shared = {
      className: classes,
      onClick: handleClick,
      "aria-disabled": blocked || undefined,
      "aria-busy": loading || undefined,
      tabIndex: blocked ? -1 : undefined,
      "data-ripple": blocked ? undefined : true,
    };
    if (external) {
      return (
        <a {...shared} href={href} target="_blank" rel="noopener noreferrer">
          {content}
        </a>
      );
    }
    if (isInternal(href)) {
      return (
        <Link {...shared} href={href}>
          {content}
        </Link>
      );
    }
    return (
      <a {...shared} href={href}>
        {content}
      </a>
    );
  }

  return (
    <button
      className={classes}
      type={type}
      disabled={disabled}
      aria-busy={loading || undefined}
      aria-disabled={loading || undefined}
      onClick={handleClick}
      data-ripple={blocked ? undefined : true}
    >
      {content}
    </button>
  );
}