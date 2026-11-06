// app/page.tsx
import { About } from "@/components/sections/about";
import { Contact } from "@/components/sections/contact";
import { Edits } from "@/components/sections/edit";
import { Hero } from "@/components/sections/hero";
import { Work } from "@/components/sections/work";

export default function Home() {
  return (
    <>
      <Hero />
      <Work />
      {/* <Edits /> */}
      <About />
      <Contact />
    </>
  );
}