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
            className="wrap enter"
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
            {error.digest && (
                <p style={{ margin: 0, color: "var(--mute)", fontSize: "0.85rem" }}>
                    Reference: {error.digest}
                </p>
            )}
            <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
                <Button variant="primary" onClick={reset}>
                    Try again
                </Button>
                <Button variant="secondary" href="/">
                    Back to home
                </Button>
            </div>
        </main>
    );
}