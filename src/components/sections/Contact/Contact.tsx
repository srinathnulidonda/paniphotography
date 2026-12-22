// src/components/sections/Contact/Contact.tsx
import { CONTACT } from "@/config/site";
import { emailHref, instagramHref } from "@/lib/contact";
import ContactForm from "./ContactForm";
import styles from "./Contact.module.css";

export default function Contact() {
  return (
    <section className={styles.contact} id="contact" aria-labelledby="contact-title">
      <div className={`wrap ${styles.grid2}`}>
        <div>
          <span className={styles.status}>Open for new shoots</span>
          <h2 id="contact-title">Let’s make something together</h2>
          <p className={styles.sub}>
            Portraits, small events or a practice shoot. Tell me what you have in mind and I’ll
            reply within a day or two.
          </p>
          <div className={styles.list}>
            <a className={styles.item} href={emailHref()}>
              <span className={styles.ic}>
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <rect x="3" y="5" width="18" height="14" rx="2" />
                  <path d="M3 7l9 6 9-6" />
                </svg>
              </span>
              <span>
                <small>Email</small>
                <b>{CONTACT.email}</b>
              </span>
              <span className={styles.go} aria-hidden="true">
                ↗
              </span>
            </a>
            <a
              className={styles.item}
              href={instagramHref()}
              target="_blank"
              rel="noopener noreferrer"
            >
              <span className={styles.ic}>
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <rect x="3" y="3" width="18" height="18" rx="5" />
                  <circle cx="12" cy="12" r="4" />
                  <circle cx="17.5" cy="6.5" r=".6" fill="currentColor" />
                </svg>
              </span>
              <span>
                <small>Instagram</small>
                <b>@{CONTACT.instagram}</b>
              </span>
              <span className={styles.go} aria-hidden="true">
                ↗
              </span>
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          </div>
        </div>
        <ContactForm />
      </div>
    </section>
  );
}