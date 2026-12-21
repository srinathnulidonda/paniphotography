// src/components/gallery/Lightbox/Lightbox.tsx
"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import type { Photo } from "@/types/gallery";
import styles from "./Lightbox.module.css";

interface LightboxProps {
  photos: Photo[];
  index: number;
  open: boolean;
  onClose: () => void;
  onStep: (dir: number) => void;
}

export default function Lightbox({ photos, index, open, onClose, onStep }: LightboxProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const touchX = useRef(0);

  useEffect(() => {
    if (!open) return;
    const opener = document.activeElement as HTMLElement | null;
    document.body.style.overflow = "hidden";
    dialogRef.current?.querySelector<HTMLElement>("button")?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      } else if (e.key === "ArrowLeft") {
        onStep(-1);
      } else if (e.key === "ArrowRight") {
        onStep(1);
      } else if (e.key === "Tab") {
        const items = dialogRef.current?.querySelectorAll<HTMLElement>("button");
        if (!items || items.length === 0) return;
        const first = items[0];
        const last = items[items.length - 1];
        const current = document.activeElement;
        if (!dialogRef.current?.contains(current)) {
          e.preventDefault();
          first.focus();
        } else if (e.shiftKey && current === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && current === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      document.removeEventListener("keydown", onKey);
      opener?.focus();
    };
  }, [open, onClose, onStep]);

  const photo = photos[index];
  if (!open || !photo) return null;

  return (
    <div
      ref={dialogRef}
      className={styles.lb}
      role="dialog"
      aria-modal="true"
      aria-label="Photo viewer"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      onTouchStart={(e) => {
        touchX.current = e.touches[0].clientX;
      }}
      onTouchEnd={(e) => {
        const d = e.changedTouches[0].clientX - touchX.current;
        if (Math.abs(d) > 50) onStep(d < 0 ? 1 : -1);
      }}
    >
      <button
        className={`${styles.btn} ${styles.close}`}
        type="button"
        aria-label="Close"
        onClick={onClose}
      >
        ✕
      </button>
      <button
        className={`${styles.btn} ${styles.prev}`}
        type="button"
        aria-label="Previous photo"
        onClick={() => onStep(-1)}
      >
        ‹
      </button>
      <Image
        key={`${photo.title}-${index}`}
        className={styles.img}
        src={photo.image}
        alt={photo.alt}
        sizes="100vw"
        placeholder="blur"
      />
      <button
        className={`${styles.btn} ${styles.next}`}
        type="button"
        aria-label="Next photo"
        onClick={() => onStep(1)}
      >
        ›
      </button>
      <div className={styles.meta}>
        {`${photo.title} – ${photo.album} (${index + 1} of ${photos.length})`}
      </div>
    </div>
  );
}