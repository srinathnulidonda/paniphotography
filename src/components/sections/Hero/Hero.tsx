// src/components/sections/Hero/Hero.tsx
import Image from "next/image";
import Button from "@/components/ui/Button/Button";
import { LOCATION, siteConfig } from "@/config/site";
import styles from "./Hero.module.css";

const ArrowCircle = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <circle cx="12" cy="12" r="11" fill="currentColor" />
    <path
      d="M7.5 16.5L16.5 7.5M16.5 7.5H10.5M16.5 7.5V13.5"
      fill="none"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ stroke: "var(--hero-fg)" }}
    />
  </svg>
);

export default function Hero() {
  return (
    <div className={styles.hero} id="top">
      <div className={styles.bg}>
        <Image
          className={styles.bgImg}
          src="/images/hero/hero.webp"
          alt={`Portrait of ${siteConfig.author}, photographer based in ${LOCATION.locality}`}
          fill
          preload
          sizes="(max-width: 820px) 100vw, 62vw"
        />
      </div>
      <div className={styles.txt}>
        <div className={styles.inner}>
          <h1 className={styles.title}>
            <Image
              className={styles.logo}
              src="/branding/hero-logo.png"
              alt={siteConfig.name}
              width={2390}
              height={1160}
              sizes="(max-width: 520px) 300px, (max-width: 820px) 380px, (max-width: 1050px) 400px, 560px"
              preload
            />
          </h1>
          <p className={styles.tagline}>
            {siteConfig.tagline}
            <br />
            {siteConfig.headline}
          </p>
          <div className={styles.btns}>
            <Button
              variant="primary"
              onDark
              size="hero"
              href="#work"
              rollText="Take a look"
              icon={<ArrowCircle />}
            >
              View my work
            </Button>
            <Button variant="secondary" onDark size="hero" href="#contact">
              Get in touch
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}