// src/app/license/page.tsx
import type { Metadata } from "next";
import Link from "next/link";
import { CONTACT, siteConfig } from "@/config/site";

export const metadata: Metadata = {
    title: "Image License",
    description: `How you can use photos by ${siteConfig.name}.`,
    alternates: { canonical: "/license" },
};

export default function LicensePage() {
    return (
        <main id="main" style={{ maxWidth: "40rem", margin: "0 auto", padding: "4rem 1.5rem" }}>
            <h1>Image license</h1>
            <p>© {siteConfig.name}. All rights reserved.</p>
            <p>
                To use any photo, ask for permission first at{" "}
                <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>.
            </p>
            <p>
                <Link href="/">Back to home</Link>
            </p>
        </main>
    );
}