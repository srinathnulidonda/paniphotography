// src/app/error.tsx
"use client";

import { useEffect } from "react";
import Button from "@/components/ui/Button/Button";

export default function ErrorPage({
    error,
    reset,
}: {
    error: Error & { digest?: string };
    reset: () => void;
}) {
    useEffect(() => {
        console.error(error);
    }, [error]);

    return (
        <main
            id="main"
            tabIndex={-1}
            className="wrap"
            style={{
                minHeight: "100svh",
                display: "flex",
                flexDirection: "column",
                alignItems: "flex-start",
                justifyContent: "center",
                gap: 24,
            }}
        >
            <h1>Something went wrong</h1>
            <p style={{ margin: 0, color: "var(--mute)" }}>
                An unexpected error occurred. Please try again.
            </p>
            <Button variant="fill" onClick={reset}>
                Try again
            </Button>
        </main>
    );
}