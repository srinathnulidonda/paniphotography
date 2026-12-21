// src/data/photos.ts
import type { Photo } from "@/types/gallery";
import architecture1 from "../../public/images/albums/architecture/architecture-1.jpeg";
import architecture2 from "../../public/images/albums/architecture/architecture-2.jpeg";
import architecture3 from "../../public/images/albums/architecture/architecture-3.jpeg";
import fashion1 from "../../public/images/albums/fashion/fashion-1.jpeg";
import fashion2 from "../../public/images/albums/fashion/fashion-2.jpeg";
import fashion3 from "../../public/images/albums/fashion/fashion-3.png";
import fashion4 from "../../public/images/albums/fashion/fashion-4.jpeg";
import fashion5 from "../../public/images/albums/fashion/fashion-5.jpeg";
import portrait1 from "../../public/images/albums/portraits/portrait-1.jpeg";
import portrait2 from "../../public/images/albums/portraits/portrait-2.jpeg";

export const photos: Photo[] = [
  {
    title: "Palace at night",
    alt: "A palace illuminated against the night sky",
    album: "Architecture",
    image: architecture1,
    highlight: true,
  },
  {
    title: "Garden light",
    alt: "A model posing in a garden in soft, glowing light",
    album: "Fashion",
    image: fashion1,
    highlight: true,
  },
  {
    title: "Pure laughter",
    alt: "A close portrait of a person laughing",
    album: "Portrait",
    image: portrait1,
    highlight: true,
  },
  {
    title: "Tower and hills",
    alt: "A tall tower in the foreground with hills behind it",
    album: "Architecture",
    image: architecture2,
  },
  {
    title: "Ivory gown",
    alt: "A model wearing an ivory gown",
    album: "Fashion",
    image: fashion2,
  },
  {
    title: "Jhumka",
    alt: "A close portrait showing a traditional jhumka earring",
    album: "Portrait",
    image: portrait2,
  },
  {
    title: "White domes",
    alt: "White domes of a building rising against the sky",
    album: "Architecture",
    image: architecture3,
    highlight: true,
  },
  {
    title: "Beneath the minaret",
    alt: "A model standing beneath a tall minaret",
    album: "Fashion",
    image: fashion3,
    highlight: true,
  },
  {
    title: "White on white",
    alt: "A model dressed in white against a white setting",
    album: "Fashion",
    image: fashion4,
    highlight: true,
  },
  {
    title: "Among the leaves",
    alt: "A model posing among green leaves",
    album: "Fashion",
    image: fashion5,
  },
];