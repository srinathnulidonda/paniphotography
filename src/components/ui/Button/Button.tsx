// src/components/ui/Button/Button.tsx

import type { MouseEventHandler, ReactNode } from "react";
import { cn } from "@/lib/utils";
import styles from "./Button.module.css";

interface ButtonProps {
  variant?: "solid" | "line" | "fill" | "out";
  size?: "default" | "hero";
  href?: string;
  type?: "button" | "submit";
  onClick?: MouseEventHandler<HTMLElement>;
  className?: string;
  rollText?: string;
  icon?: ReactNode;
  children: ReactNode;
}

export default function Button({
  variant = "fill",
  size = "default",
  href,
  type = "button",
  onClick,
  className,
  rollText,
  icon,
  children,
}: ButtonProps) {
  const classes = cn(
    styles.btn,
    styles[variant],
    size === "hero" && styles.hero,
    rollText && styles.rollable,
    className,
  );

  const content = (
    <>
      {rollText ? (
        <span className={styles.roll}>
          <span className={styles.rollFront}>{children}</span>
          <span className={styles.rollBack} aria-hidden="true">
            {rollText}
          </span>
        </span>
      ) : (
        children
      )}
      {icon && (
        <span className={styles.icon} aria-hidden="true">
          {icon}
        </span>
      )}
    </>
  );

  if (href) {
    return (
      <a className={classes} href={href} onClick={onClick} data-ripple>
        {content}
      </a>
    );
  }
  return (
    <button className={classes} type={type} onClick={onClick} data-ripple>
      {content}
    </button>
  );
}
