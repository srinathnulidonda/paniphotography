// src/components/gallery/PhotoGrid/PhotoGrid.tsx
import PhotoCard from "@/components/gallery/PhotoCard/PhotoCard";
import type { Photo } from "@/types/gallery";
import styles from "./PhotoGrid.module.css";

interface PhotoGridProps {
  photos: Photo[];
  onOpen: (index: number) => void;
}

const SIZES =
  "(min-width: 2100px) 20vw, (min-width: 1500px) 25vw, (min-width: 1025px) and (hover: hover) 25vw, (min-width: 900px) 33vw, 50vw";

export default function PhotoGrid({ photos, onOpen }: PhotoGridProps) {
  if (photos.length === 0) {
    return <p className={styles.empty}>No photos to show here yet.</p>;
  }
  return (
    <div className={styles.grid}>
      {photos.map((p, k) => (
        <PhotoCard key={`${p.title}-${k}`} photo={p} sizes={SIZES} onOpen={() => onOpen(k)} />
      ))}
    </div>
  );
}