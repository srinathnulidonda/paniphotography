// src/app/page.tsx
import Footer from "@/components/layout/Footer/Footer";
import Navbar from "@/components/layout/Navbar/Navbar";
import About from "@/components/sections/About/About";
import Contact from "@/components/sections/Contact/Contact";
import Hero from "@/components/sections/Hero/Hero";
import Portfolio from "@/components/sections/Portfolio/Portfolio";
import SelectedWork from "@/components/sections/SelectedWork/SelectedWork";
import BackToTop from "@/components/ui/BackToTop/BackToTop";

export default function HomePage() {
  return (
    <>
      <Navbar />
      <BackToTop />
      <main id="main" tabIndex={-1}>
        <Hero />
        <SelectedWork />
        <Portfolio />
        <About />
        <Contact />
      </main>
      <Footer />
    </>
  );
}