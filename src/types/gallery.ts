// src/types/gallery.ts
import type { StaticImageData } from "next/image";

export type AlbumName = "Architecture" | "Fashion" | "Portrait";

export interface Photo {
  title: string;
  alt: string;
  album: AlbumName;
  image: StaticImageData;
  highlight?: boolean;
}

export interface Album {
  name: AlbumName;
  cover: Photo;
  photos: Photo[];
}