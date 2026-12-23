// src/components/ui/SectionHeading/SectionHeading.tsx
import type { ReactNode } from "react";
import styles from "./SectionHeading.module.css";

interface SectionHeadingProps {
  id?: string;
  title: string;
  sub?: string;
  children?: ReactNode;
}

export default function SectionHeading({ id, title, sub, children }: SectionHeadingProps) {
  return (
    <div className={styles.head} data-reveal>
      <div>
        <h2 id={id}>{title}</h2>
        {sub && <p className={styles.sub}>{sub}</p>}
      </div>
      {children}
    </div>
  );
}