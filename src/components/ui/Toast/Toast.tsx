// src/components/ui/Toast/Toast.tsx

import { cn } from "@/lib/utils";
import styles from "./Toast.module.css";

interface ToastProps {
  text: string;
  visible: boolean;
}

export default function Toast({ text, visible }: ToastProps) {
  return (
    <div className={cn(styles.snack, visible && styles.show)} role="status" aria-live="polite">
      {text}
    </div>
  );
}
