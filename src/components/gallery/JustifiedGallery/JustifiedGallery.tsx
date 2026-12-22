// src/components/gallery/JustifiedGallery/JustifiedGallery.tsx
"use client";

import { useLayoutEffect, useMemo, useRef, useState } from "react";
import PhotoCard from "@/components/gallery/PhotoCard/PhotoCard";
import { justify } from "@/lib/justify";
import { layoutAspectOf } from "@/lib/utils";
import type { Photo } from "@/types/gallery";
import styles from "./JustifiedGallery.module.css";

interface JustifiedGalleryProps {
  photos: Photo[];
  onOpen: (index: number) => void;
}

const SIZES = "(max-width: 820px) 100vw, 420px";
const DESKTOP = "(min-width: 1025px) and (hover: hover)";

export default function JustifiedGallery({ photos, onOpen }: JustifiedGalleryProps) {
  const boxRef = useRef<HTMLDivElement>(null);
  const [metrics, setMetrics] = useState({ width: 0, gap: 0, target: 240 });
  const ratios = useMemo(() => photos.map(layoutAspectOf), [photos]);

  useLayoutEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const measure = () => {
      const width = el.clientWidth;
      const gap = parseFloat(getComputedStyle(el).columnGap) || 0;
      let target: number;
      if (window.matchMedia(DESKTOP).matches) {
        target = Math.max(190, Math.min(260, window.innerWidth * 0.18));
      } else if (width < 600) {
        target = Math.max(190, Math.min(300, width * 0.6));
      } else {
        target = Math.max(170, Math.min(340, window.innerWidth * 0.22));
      }
      setMetrics((m) =>
        m.width === width && m.gap === gap && m.target === target ? m : { width, gap, target },
      );
    };
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

  const rows = useMemo(
    () => (metrics.width ? justify(ratios, metrics.width, metrics.gap, metrics.target) : []),
    [ratios, metrics],
  );

  return (
    <div className={styles.gallery} ref={boxRef}>
      {rows.map((row, ri) => {
        const widths = row.idx.map((k) => Math.floor(ratios[k] * row.h));
        const slack = Math.floor(
          metrics.width - metrics.gap * (row.idx.length - 1) - widths.reduce((a, b) => a + b, 0),
        );
        if (slack > 0 && slack <= row.idx.length) widths[widths.length - 1] += slack;
        return (
          <div className={styles.row} key={ri}>
            {row.idx.map((k, n) => (
              <PhotoCard
                key={k}
                photo={photos[k]}
                variant="row"
                sizes={SIZES}
                style={{ width: widths[n], height: row.h }}
                onOpen={() => onOpen(k)}
              />
            ))}
          </div>
        );
      })}
    </div>
  );
}