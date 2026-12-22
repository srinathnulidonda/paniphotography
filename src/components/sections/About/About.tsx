// src/components/sections/About/About.tsx
import Button from "@/components/ui/Button/Button";
import SafeImage from "@/components/ui/SafeImage/SafeImage";
import { LOCATION, siteConfig } from "@/config/site";
import { about } from "@/data/about";
import styles from "./About.module.css";

export default function About() {
  return (
    <section id="about" aria-labelledby="about-title">
      <div className={`wrap ${styles.about}`}>
        <figure className={styles.portrait}>
          <SafeImage
            className={styles.photo}
            src={about.image}
            alt={`Portrait of ${siteConfig.author}, photographer based in ${LOCATION.locality}`}
            width={1200}
            height={1600}
            sizes="(max-width: 520px) 100vw, (max-width: 820px) 420px, 30vw"
          />
        </figure>
        <div>
          <h2 id="about-title">{about.heading}</h2>
          <p className={styles.lead}>{about.lead}</p>
          <p>{about.body}</p>
          <div className={styles.pillars}>
            {about.pillars.map((p) => (
              <div className={styles.pillar} key={p.title}>
                <b>{p.title}</b>
                <span>{p.text}</span>
              </div>
            ))}
          </div>
          <div className={styles.actions}>
            <Button variant="fill" href="#contact">
              Work with me
            </Button>
            <Button variant="out" href="#work">
              See my work
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}