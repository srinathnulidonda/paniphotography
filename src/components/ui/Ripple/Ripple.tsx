// src/components/ui/Ripple/Ripple.tsx
"use client";

import { useEffect } from "react";

export default function Ripple() {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      const el = target?.closest<HTMLElement>("[data-ripple]");
      if (!el) return;
      const r = el.getBoundingClientRect();
      const d = Math.max(r.width, r.height) * 2;
      const fromKeyboard = e.detail === 0;
      const x = fromKeyboard ? r.width / 2 : e.clientX - r.left;
      const y = fromKeyboard ? r.height / 2 : e.clientY - r.top;
      const dot = document.createElement("span");
      dot.className = "ripple-dot";
      dot.style.cssText = `width:${d}px;height:${d}px;left:${x - d / 2}px;top:${y - d / 2}px`;
      el.appendChild(dot);
      setTimeout(() => dot.remove(), 650);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  return null;
}