// src/app/insights/error.tsx
"use client";

import { useRouter } from "next/navigation";
import { useEffect, useTransition } from "react";
import styles from "./insights.module.css";

export default function InsightsError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
    const router = useRouter();
    const [pending, startTransition] = useTransition();
    useEffect(() => {
        console.error(error);
    }, [error]);
    const retry = () =>
        startTransition(() => {
            router.refresh();
            reset();
        });
    return (
        <main id="main" tabIndex={-1} className={styles.main}>
            <div role="alert" className={`${styles.card} ${styles.state} ${styles.error}`}>
                <span aria-hidden="true" className={styles.stateIcon}>!</span>
                <h1 className={styles.heading}>Insights couldn’t load</h1>
                <p>{error.digest ? `Reference: ${error.digest}` : "Check your connection and try again."}</p>
                <button type="button" onClick={retry} disabled={pending} className={styles.button}>
                    {pending ? "Retrying…" : "Try again"}
                </button>
            </div>
        </main>
    );
}