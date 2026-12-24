// src/components/sections/Contact/Contact.tsx
import type { CSSProperties, ReactNode } from "react";
import { CONTACT } from "@/config/site";
import { emailHref, instagramHref, whatsappDisplay, whatsappHref } from "@/lib/contact";
import ContactForm from "./ContactForm";
import styles from "./Contact.module.css";

interface ItemProps {
  href: string;
  label: string;
  value: string;
  icon: ReactNode;
  index: number;
  external?: boolean;
}

const iconProps = {
  width: 20,
  height: 20,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
};

function ContactItem({ href, label, value, icon, index, external = false }: ItemProps) {
  return (
    <a
      className={styles.item}
      href={href}
      data-reveal
      style={{ "--r": index } as CSSProperties}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
    >
      <span className={styles.ic}>{icon}</span>
      <span>
        <small>{label}</small>
        <b>{value}</b>
      </span>
      <span className={styles.go} aria-hidden="true">
        ↗
      </span>
      {external && <span className="sr-only">(opens in a new tab)</span>}
    </a>
  );
}

export default function Contact() {
  return (
    <section className={styles.contact} id="contact" aria-labelledby="contact-title">
      <div className={`wrap ${styles.grid2}`}>
        <div>
          <span className={styles.status} data-reveal>
            <span className={styles.dot} aria-hidden="true" />
            Open for new shoots
          </span>
          <h2 id="contact-title" data-reveal>
            Let’s make something together
          </h2>
          <p className={styles.sub} data-reveal>
            Book a photoshoot in Hyderabad for portraits, fashion, small events, products or
            practice. Tell me what you have in mind and I’ll reply within a day or two.
          </p>
          <div className={styles.list}>
            <ContactItem
              index={0}
              href={emailHref()}
              label="Email"
              value={CONTACT.email}
              icon={
                <svg {...iconProps}>
                  <rect x="3" y="5" width="18" height="14" rx="2" />
                  <path d="M3 7l9 6 9-6" />
                </svg>
              }
            />
            <ContactItem
              index={1}
              external
              href={whatsappHref("Hi! I found your portfolio and I’d like to know more about booking a shoot.")}
              label="WhatsApp"
              value={whatsappDisplay()}
              icon={
                <svg {...iconProps}>
                  <path d="M20 12a8 8 0 01-11.8 7L4 20l1.1-4A8 8 0 1120 12z" />
                </svg>
              }
            />
            <ContactItem
              index={2}
              external
              href={instagramHref()}
              label="Instagram"
              value={`@${CONTACT.instagram}`}
              icon={
                <svg {...iconProps}>
                  <rect x="3" y="3" width="18" height="18" rx="5" />
                  <circle cx="12" cy="12" r="4" />
                  <circle cx="17.5" cy="6.5" r=".6" fill="currentColor" />
                </svg>
              }
            />
          </div>
        </div>
        <ContactForm />
      </div>
    </section>
  );
}