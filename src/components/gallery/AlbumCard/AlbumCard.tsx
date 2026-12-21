// src/components/gallery/AlbumCard/AlbumCard.tsx
import Image from "next/image";
import { cn, countText } from "@/lib/utils";
import type { Album } from "@/types/gallery";
import styles from "./AlbumCard.module.css";

interface AlbumCardProps {
  album: Album;
  featured?: boolean;
  onOpen: () => void;
}

export default function AlbumCard({ album, featured = false, onOpen }: AlbumCardProps) {
  const count = countText(album.photos.length);
  const sizes = featured
    ? "(max-width: 600px) 100vw, 33vw"
    : "(max-width: 600px) 50vw, 33vw";

  return (
    <button
      type="button"
      className={cn(styles.album, featured && styles.featured)}
      aria-label={`Open ${album.name} album, ${count}`}
      onClick={onOpen}
    >
      <span className={styles.cov}>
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