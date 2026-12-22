// src/components/gallery/AlbumCard/AlbumCard.tsx
"use client";

import Image from "next/image";
import { useRef } from "react";
import { cn, countText } from "@/lib/utils";
import type { Album } from "@/types/gallery";
import styles from "./AlbumCard.module.css";

interface AlbumCardProps {
  album: Album;
  featured?: boolean;
  onOpen: (cover: HTMLElement) => void;
}

export default function AlbumCard({ album, featured = false, onOpen }: AlbumCardProps) {
  const coverRef = useRef<HTMLSpanElement>(null);
  const count = countText(album.photos.length);
  const sizes = featured
    ? "(max-width: 600px) 100vw, (min-width: 1025px) and (hover: hover) 280px, 33vw"
    : "(max-width: 600px) 50vw, (min-width: 1025px) and (hover: hover) 280px, 33vw";

  return (
    <button
      type="button"
      className={cn(styles.album, featured && styles.featured)}
      aria-label={`Open ${album.name} album, ${count}`}
      data-album={album.name}
      onClick={() => {
        if (coverRef.current) onOpen(coverRef.current);
      }}
    >
      <span className={styles.cov} ref={coverRef}>
        <Image
          className={styles.img}
          src={album.cover.image}
          alt=""
          fill
          sizes={sizes}
          placeholder="blur"
        />
      </span>
      <b className={styles.name}>{album.name}</b>
      <small className={styles.count}>{count}</small>
    </button>
  );
}