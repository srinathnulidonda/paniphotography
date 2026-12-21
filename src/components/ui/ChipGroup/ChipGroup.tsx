// src/components/ui/ChipGroup/ChipGroup.tsx

import { cn } from "@/lib/utils";
import styles from "./ChipGroup.module.css";

interface ChipGroupProps {
  options: string[];
  value: string;
  onChange: (value: string) => void;
  label: string;
  scrollOnMobile?: boolean;
}

export default function ChipGroup({ options, value, onChange, label, scrollOnMobile = false }: ChipGroupProps) {
  return (
    <div className={cn(styles.group, scrollOnMobile && styles.scroll)} role="group" aria-label={label}>
      {options.map((o) => (
        <button
          key={o}
          type="button"
          className={styles.chip}
          aria-pressed={o === value}
          onClick={() => onChange(o)}
        >
          {o}
        </button>
      ))}
    </div>
  );
}
