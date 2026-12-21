// src/components/sections/SelectedWork/SelectedWork.tsx
"use client";

import { useMemo, useState } from "react";
import Lightbox from "@/components/gallery/Lightbox/Lightbox";
import PhotoGrid from "@/components/gallery/PhotoGrid/PhotoGrid";
import ChipGroup from "@/components/ui/ChipGroup/ChipGroup";
import SectionHeading from "@/components/ui/SectionHeading/SectionHeading";
import { albums } from "@/data/albums";
import { photos } from "@/data/photos";
import { useLightbox } from "@/hooks/useLightbox";

const highlights = photos.filter((p) => p.highlight);
const categories = [
  "All",
  ...albums.map((a) => a.name).filter((name) => highlights.some((p) => p.album === name)),
];

export default function SelectedWork() {
  const [current, setCurrent] = useState("All");
  const lightbox = useLightbox();
  const list = useMemo(
    () => highlights.filter((p) => current === "All" || p.album === current),
    [current],
  );

  return (
    <section id="work">
      <div className="wrap">
        <SectionHeading
          title="Highlights"
          sub="The frames I’m proudest of so far. Click any photo to see it full size."
        >
          <ChipGroup
            options={categories}
            value={current}
            onChange={setCurrent}
            label="Filter photos"
            scrollOnMobile
          />
        </SectionHeading>
        <PhotoGrid photos={list} onOpen={(k) => lightbox.openAt(list, k)} />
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