// src/components/layout/Navbar/Navbar.tsx
"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import ThemeToggle from "@/components/ui/ThemeToggle/ThemeToggle";
import { navLinks, siteConfig } from "@/config/site";
import { useScrolledPast } from "@/hooks/useScrolledPast";
import { cn } from "@/lib/utils";
import styles from "./Navbar.module.css";

interface SectionBounds {
  href: string;
  top: number;
  bottom: number;
}

export default function Navbar() {
  const solid = useScrolledPast(1, 90);
  const [open, setOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("");
  const menuRef = useRef<HTMLDivElement>(null);
  const burgerRef = useRef<HTMLButtonElement>(null);
  const scrollLocked = useRef(false);
  const releaseTimer = useRef<number | undefined>(undefined);

  useEffect(() => {
    let frame = 0;

    const updateActiveSection = () => {
      const sections: SectionBounds[] = [];
      for (const link of navLinks) {
        if (!link.href.startsWith("#")) continue;
        const element = document.getElementById(link.href.slice(1));
        if (!element) continue;
        const rect = element.getBoundingClientRect();
        sections.push({ href: link.href, top: rect.top, bottom: rect.bottom });
      }
      sections.sort((a, b) => a.top - b.top);

      const offset = Math.max(90, window.innerHeight * 0.25);
      const scrollHeight = document.documentElement.scrollHeight;
      const atBottom =
        scrollHeight > window.innerHeight &&
        window.scrollY + window.innerHeight >= scrollHeight - 4;

      let current = "";
      for (const section of sections) {
        if (section.top <= offset && section.bottom > offset) {
          current = section.href;
        }
      }
      if (atBottom && sections.length > 0) {
        const lastSection = sections[sections.length - 1];
        if (lastSection.top < window.innerHeight && lastSection.bottom > 0) {
          current = lastSection.href;
        }
      }
      setActiveSection(current);
    };

    const onScroll = () => {
      if (scrollLocked.current) {
        window.clearTimeout(releaseTimer.current);
        releaseTimer.current = window.setTimeout(() => {
          scrollLocked.current = false;
          updateActiveSection();
        }, 150);
        return;
      }
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(updateActiveSection);
    };

    frame = requestAnimationFrame(updateActiveSection);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    window.addEventListener("load", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(releaseTimer.current);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      window.removeEventListener("load", onScroll);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        burgerRef.current?.focus();
      }
    };
    const closeIfOutside = (e: Event) => {
      const target = e.target as Node;
      if (!menuRef.current?.contains(target) && !burgerRef.current?.contains(target)) {
        setOpen(false);
      }
    };
    const mq = window.matchMedia("(min-width: 821px)");
    const onMq = (e: MediaQueryListEvent) => {
      if (e.matches) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", closeIfOutside);
    document.addEventListener("focusin", closeIfOutside);
    mq.addEventListener("change", onMq);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", closeIfOutside);
      document.removeEventListener("focusin", closeIfOutside);
      mq.removeEventListener("change", onMq);
    };
  }, [open]);

  const selectSection = (href: string) => {
    setActiveSection(href);
    setOpen(false);
    scrollLocked.current = true;
    window.clearTimeout(releaseTimer.current);
    releaseTimer.current = window.setTimeout(() => {
      scrollLocked.current = false;
    }, 200);
  };

  return (
    <nav
      className={cn(styles.nav, solid && styles.solid, open && styles.open)}
      aria-label="Main navigation"
    >
      <div className={`wrap ${styles.inner}`}>
        <a
          className={styles.logo}
          href="#top"
          aria-label={`${siteConfig.name} – home`}
          onClick={() => selectSection("")}
        >
          <Image
            className={styles.logoImg}
            src="/branding/logo.png"
            alt={siteConfig.name}
            width={1983}
            height={793}
            sizes="160px"
            loading="eager"
          />
        </a>
        <div className={styles.right}>
          <button
            ref={burgerRef}
            className={cn(styles.ico, styles.burger)}
            type="button"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="menu"
            onClick={() => setOpen((prev) => !prev)}
            data-ripple
          >
            <svg viewBox="0 0 32 32" aria-hidden="true">
              <path
                className={cn(styles.line, styles.lineTopBottom)}
                d="M27 10 13 10C10.8 10 9 8.2 9 6 9 3.5 10.8 2 13 2 15.2 2 17 3.8 17 6L17 26C17 28.2 18.8 30 21 30 23.2 30 25 28.2 25 26 25 23.8 23.2 22 21 22L7 22"
              />
              <path className={styles.line} d="M7 16 27 16" />
            </svg>
          </button>
          <div ref={menuRef} className={styles.menu} id="menu">
            <div className={styles.links}>
              {navLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className={cn(styles.navLink, activeSection === link.href && styles.active)}
                  aria-current={activeSection === link.href ? "location" : undefined}
                  onClick={() => selectSection(link.href)}
                  data-ripple
                >
                  {link.label}
                </a>
              ))}
            </div>
            <div className={styles.themeRow}>
              <span className={styles.themeLabel}>Theme</span>
              <ThemeToggle className={cn(styles.ico, styles.themeToggle)} />
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}