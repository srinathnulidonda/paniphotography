// src/app/license/page.tsx
import type { Metadata } from "next";
import Footer from "@/components/layout/Footer/Footer";
import BackButton from "@/components/ui/BackButton/BackButton";
import { CONTACT, siteConfig } from "@/config/site";
import { emailHref } from "@/lib/contact";
import { pageMetadata } from "@/lib/seo";
import styles from "./license.module.css";

export const metadata: Metadata = pageMetadata({
    title: "Image License",
    description: `How you can use photos by ${siteConfig.name}.`,
    path: "/license",
});

const REQUEST_FIELDS = [
    { label: "Photo or album", hint: "The image or set you’d like to use" },
    { label: "Where it will be used", hint: "Print, website or social media, and how" },
    { label: "For how long", hint: "The period you need it for" },
];

const REQUEST_BODY = REQUEST_FIELDS.map(({ label }) => `${label}:\n`).join("\n");

export default function LicensePage() {
    const [emailUser, emailDomain] = CONTACT.email.split("@");

    return (
        <div className={styles.shell}>
            <main id="main" tabIndex={-1} className={`wrap enter ${styles.page}`}>
                <BackButton href="/" label="Back to home" />
                <div className={styles.layout}>
                    <div className={styles.intro}>
                        <h1 className={styles.title}>Image license</h1>
                        <p className={styles.lead}>
                            Every photo on this site was made by {siteConfig.author}. Please ask for
                            permission before you use one, whether in print, online or on social media.
                        </p>
                        <p className={styles.email}>
                            Write to{" "}
                            <a href={emailHref("Photo license request", REQUEST_BODY)}>
                                {emailUser}
                                <wbr />@{emailDomain}
                            </a>
                        </p>
                    </div>
                    <section className={styles.request} aria-labelledby="request-heading">
                        <h2 id="request-heading" className={styles.sub}>
                            Include in your request
                        </h2>
                        <dl className={styles.fields}>
                            {REQUEST_FIELDS.map(({ label, hint }) => (
                                <div key={label} className={styles.field}>
                                    <dt>{label}</dt>
                                    <dd>{hint}</dd>
                                </div>
                            ))}
                        </dl>
                        <p className={styles.rights}>© {siteConfig.name}. All rights reserved.</p>
                    </section>
                </div>
            </main>
            <Footer />
        </div>
    );
}