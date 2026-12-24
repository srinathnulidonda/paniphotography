// src/components/sections/Portfolio/Portfolio.tsx
"use client";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import AlbumCard from "@/components/gallery/AlbumCard/AlbumCard";
import JustifiedGallery from "@/components/gallery/JustifiedGallery/JustifiedGallery";
import LazyLightbox from "@/components/gallery/Lightbox/LazyLightbox";
import BackButton from "@/components/ui/BackButton/BackButton";
import SectionHeading from "@/components/ui/SectionHeading/SectionHeading";
import { albums } from "@/data/albums";
import { useLightbox } from "@/hooks/useLightbox";
import { countText, scrollBehavior } from "@/lib/utils";
import styles from "./Portfolio.module.css";

const OPEN_MS = 720;
const EASE_OUT = "cubic-bezier(.22,1,.36,1)";

const scrollToSection = () =>
  document
    .getElementById("portfolio")
    ?.scrollIntoView({ behavior: scrollBehavior(), block: "start" });

export default function Portfolio() {
  const [active, setActive] = useState<number | null>(null);
  const lightbox = useLightbox();
  const barRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const origin = useRef<{ rect: DOMRect; radius: number } | null>(null);
  const restore = useRef<string | null>(null);
  const album = active !== null ? albums[active] : null;
  const hasFeatured = albums.length % 2 === 1;

  useLayoutEffect(() => {
    const from = origin.current;
    origin.current = null;
    const view = viewRef.current;
    const inner = innerRef.current;
    if (active === null || !from || !view || !inner) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const fade = view.animate([{ opacity: 0 }, { opacity: 1 }], {
        duration: 250,
        easing: "ease",
      });
      return () => fade.cancel();
    }

    const v = view.getBoundingClientRect();
    const o = from.rect;
    const top = Math.max(0, o.top - v.top);
    const left = Math.max(0, o.left - v.left);
    const right = Math.max(0, v.right - o.right);
    const bottomEdge = Math.max(0, o.bottom - v.top);
    const r = from.radius;
    const startClip = `inset(${top}px ${right}px calc(100% - ${bottomEdge}px) ${left}px round ${r}px)`;
    const endClip = "inset(0px 0px 0px 0px round 0px)";
    const cx = o.left + o.width / 2 - v.left;
    const cy = o.top + o.height / 2 - v.top;

    view.style.overflow = "clip";
    inner.style.transformOrigin = `${cx}px ${cy}px`;

    const a = view.animate([{ clipPath: startClip }, { clipPath: endClip }], {
      duration: OPEN_MS,
      easing: EASE_OUT,
    });
    const b = inner.animate([{ transform: "scale(1.18)" }, { transform: "scale(1)" }], {
      duration: OPEN_MS,
      easing: EASE_OUT,
    });

    const reset = () => {
      view.style.overflow = "";
      inner.style.transformOrigin = "";
    };
    Promise.all([a.finished, b.finished]).then(reset, reset);

    return () => {
      a.cancel();
      b.cancel();
      reset();
    };
  }, [active]);

  useEffect(() => {
    const bar = barRef.current;
    if (active === null || !bar) return;
    bar.querySelector("button")?.focus({ preventScroll: true });
    const onMobile = window.matchMedia("(max-width: 820px)").matches;
    const target = onMobile ? bar : document.getElementById("portfolio");
    target?.scrollIntoView({ behavior: scrollBehavior(), block: "start" });
  }, [active]);

  useEffect(() => {
    if (active !== null || !restore.current) return;
    const name = restore.current;
    restore.current = null;
    document
      .querySelector<HTMLElement>(`[data-album="${CSS.escape(name)}"]`)
      ?.focus({ preventScroll: true });
  }, [active]);

  const openAlbum = (i: number, cover: HTMLElement) => {
    origin.current = {
      rect: cover.getBoundingClientRect(),
      radius: parseFloat(getComputedStyle(cover).borderTopLeftRadius) || 0,
    };
    setActive(i);
  };

  const closeAlbum = useCallback(() => {
    restore.current = album?.name ?? null;
    setActive(null);
    scrollToSection();
  }, [album]);

  useEffect(() => {
    if (active === null || lightbox.open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !e.defaultPrevented) closeAlbum();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [active, lightbox.open, closeAlbum]);

  return (
    <section id="portfolio" aria-labelledby="portfolio-title">
      <div className="wrap">
        <SectionHeading
          id="portfolio-title"
          title="Portfolio"
          sub="Portrait, fashion and architecture photography from Hyderabad. Pick an album to see its photos."
        />
        <p className="sr-only" role="status">
          {album
            ? `Showing the ${album.name} album, ${countText(album.photos.length)}`
            : "Showing all albums"}
        </p>
        {album ? (
          <div ref={viewRef}>
            <div ref={innerRef}>
              <div className={styles.albumbar} ref={barRef}>
                <BackButton label="All albums" onClick={closeAlbum} />
                <div className={styles.albumTitle}>
                  <h3 className={styles.albumName}>{album.name}</h3>
                  <span className={styles.albumCount}>{countText(album.photos.length)}</span>
                </div>
              </div>
              <JustifiedGallery
                key={album.name}
                photos={album.photos}
                onOpen={(k) => lightbox.openAt(album.photos, k)}
              />
              <div className={styles.backBottom}>
                <BackButton label="All albums" onClick={closeAlbum} />
              </div>
            </div>
          </div>
        ) : albums.length === 0 ? (
          <p className={styles.empty}>Albums are coming soon.</p>
        ) : (
          <div className={styles.albums}>
            {albums.map((a, i) => (
              <AlbumCard
                key={a.name}
                album={a}
                featured={hasFeatured && i === 0}
                onOpen={(cover) => openAlbum(i, cover)}
              />
            ))}
          </div>
        )}
      </div>
      <LazyLightbox
        photos={lightbox.photos}
        index={lightbox.index}
        open={lightbox.open}
        onClose={lightbox.close}
      />
    </section>
  );
}