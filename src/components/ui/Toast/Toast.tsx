// src/components/ui/Toast/Toast.tsx
import { cn } from "@/lib/utils";
import styles from "./Toast.module.css";

interface ToastProps {
  text: string;
  visible: boolean;
  tone?: "info" | "success" | "error";
}

export default function Toast({ text, visible, tone = "info" }: ToastProps) {
  return (
    <div
      className={cn(styles.snack, styles[tone], visible && styles.show)}
      role={tone === "error" ? "alert" : "status"}
      aria-live={tone === "error" ? "assertive" : "polite"}
    >
      {text}
    </div>
  );
}