// src/components/gallery/PhotoCard/PhotoCard.tsx
import Image from "next/image";
import type { CSSProperties } from "react";
import { cn, layoutAspectOf } from "@/lib/utils";
import type { Photo } from "@/types/gallery";
import styles from "./PhotoCard.module.css";

interface PhotoCardProps {
  photo: Photo;
  sizes: string;
  variant?: "masonry" | "row";
  style?: CSSProperties;
  onOpen: () => void;
}

export default function PhotoCard({
  photo,
  sizes,
  variant = "masonry",
  style,
  onOpen,
}: PhotoCardProps) {
  const cardStyle: CSSProperties =
    variant === "masonry" ? { aspectRatio: layoutAspectOf(photo), ...style } : { ...style };

  return (
    <button
      type="button"
      className={cn(styles.tile, variant === "row" && styles.row)}
      style={cardStyle}
      aria-label={`Open ${photo.title}`}
      data-tile
      data-reveal={variant === "masonry" ? "" : undefined}
      onClick={onOpen}
    >
      <Image
        className={styles.img}
        src={photo.image}
        alt={photo.alt}
        fill
        sizes={sizes}
        placeholder="blur"
      />
      <span className={styles.cap} aria-hidden="true">
        {photo.title}
      </span>
    </button>
  );
}