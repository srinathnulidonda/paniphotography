// src/data/albums.ts
import { photos } from "@/data/photos";
import type { Album, AlbumName } from "@/types/gallery";

const albumNames: AlbumName[] = ["Architecture", "Fashion", "Portrait"];

export const albums: Album[] = albumNames
  .map((name) => {
    const items = photos.filter((p) => p.album === name);
    return { name, cover: items[0], photos: items };
  })
  .filter((album) => album.photos.length > 0);