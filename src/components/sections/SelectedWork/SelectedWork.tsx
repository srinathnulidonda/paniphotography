// src/components/sections/SelectedWork/SelectedWork.tsx
"use client";
import { useMemo, useState } from "react";
import LazyLightbox from "@/components/gallery/Lightbox/LazyLightbox";
import PhotoGrid from "@/components/gallery/PhotoGrid/PhotoGrid";
import ChipGroup from "@/components/ui/ChipGroup/ChipGroup";
import SectionHeading from "@/components/ui/SectionHeading/SectionHeading";
import { albums } from "@/data/albums";
import { photos } from "@/data/photos";
import { useLightbox } from "@/hooks/useLightbox";
import { countText } from "@/lib/utils";

const highlights = photos.filter((p) => p.highlight);
const categories = [
  "All",
  ...albums.map((a) => a.name).filter((name) => highlights.some((p) => p.album === name)),
];

export default function SelectedWork() {
  const [current, setCurrent] = useState("All");
  const [animate, setAnimate] = useState(false);
  const lightbox = useLightbox();

  const list = useMemo(
    () => highlights.filter((p) => current === "All" || p.album === current),
    [current],
  );

  const choose = (value: string) => {
    setAnimate(true);
    setCurrent(value);
  };

  return (
    <section id="work" aria-labelledby="work-title">
      <div className="wrap">
        <SectionHeading
          id="work-title"
          title="Highlights"
          sub="The frames I’m proudest of so far. Click any photo to see it full size."
        >
          <ChipGroup
            options={categories}
            value={current}
            onChange={choose}
            label="Filter photos"
            scrollOnMobile
          />
        </SectionHeading>
        <p className="sr-only" role="status">
          {`Showing ${countText(list.length)}`}
        </p>
        <div key={current} className={animate ? "fade-in" : undefined}>
          <PhotoGrid photos={list} onOpen={(k) => lightbox.openAt(list, k)} />
        </div>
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