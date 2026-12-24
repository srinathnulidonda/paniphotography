// src/app/page.tsx
import Footer from "@/components/layout/Footer/Footer";
import Navbar from "@/components/layout/Navbar/Navbar";
import About from "@/components/sections/About/About";
import Contact from "@/components/sections/Contact/Contact";
import Hero from "@/components/sections/Hero/Hero";
import Portfolio from "@/components/sections/Portfolio/Portfolio";
import SelectedWork from "@/components/sections/SelectedWork/SelectedWork";
import BackToTop from "@/components/ui/BackToTop/BackToTop";
import { HOME_URL } from "@/config/site";
import { buildJsonLd } from "@/lib/structuredData";

const jsonLd = buildJsonLd();

export default function HomePage() {
  return (
    <>
      <link rel="canonical" href={HOME_URL} />
      <meta property="og:url" content={HOME_URL} />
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
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
    </>
  );
}