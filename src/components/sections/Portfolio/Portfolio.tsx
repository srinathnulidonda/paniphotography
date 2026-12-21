// src/components/sections/Portfolio/Portfolio.tsx
"use client";

import { useEffect, useRef, useState } from "react";
import AlbumCard from "@/components/gallery/AlbumCard/AlbumCard";
import JustifiedGallery from "@/components/gallery/JustifiedGallery/JustifiedGallery";
import Lightbox from "@/components/gallery/Lightbox/Lightbox";
import BackButton from "@/components/ui/BackButton/BackButton";
import SectionHeading from "@/components/ui/SectionHeading/SectionHeading";
import { albums } from "@/data/albums";
import { useLightbox } from "@/hooks/useLightbox";
import { countText, scrollBehavior } from "@/lib/utils";
import styles from "./Portfolio.module.css";

const scrollToSection = () =>
  document
    .getElementById("portfolio")
    ?.scrollIntoView({ behavior: scrollBehavior(), block: "start" });

export default function Portfolio() {
  const [active, setActive] = useState<number | null>(null);
  const lightbox = useLightbox();
  const barRef = useRef<HTMLDivElement>(null);
  const album = active !== null ? albums[active] : null;
  const hasFeatured = albums.length % 2 === 1;

  useEffect(() => {
    const bar = barRef.current;
    if (active === null || !bar) return;
    bar.querySelector("button")?.focus({ preventScroll: true });
    const onMobile = window.matchMedia("(max-width: 820px)").matches;
    const target = onMobile ? bar : document.getElementById("portfolio");
    target?.scrollIntoView({ behavior: scrollBehavior(), block: "start" });
  }, [active]);

  const closeAlbum = () => {
    setActive(null);
    scrollToSection();
  };

  return (
    <section id="portfolio">
      <div className="wrap">
        <SectionHeading
          title="Portfolio"
          sub="Browse my work by album. Pick one to see all of its photos."
        />
        {album ? (
          <div>
            <div className={styles.albumbar} ref={barRef}>
              <BackButton label="All albums" onClick={closeAlbum} />
              <div className={styles.albumTitle}>
                <b className={styles.albumName}>{album.name}</b>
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
        ) : (
          <div className={styles.albums}>
            {albums.map((a, i) => (
              <AlbumCard
                key={a.name}
                album={a}
                featured={hasFeatured && i === 0}
                onOpen={() => setActive(i)}
              />
            ))}
          </div>
        )}
      </div>
      <Lightbox
        photos={lightbox.photos}
        index={lightbox.index}
        open={lightbox.open}
        onClose={lightbox.close}
        onStep={lightbox.step}
      />
    </section>
  );
}