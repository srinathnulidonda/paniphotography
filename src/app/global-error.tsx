// src/app/global-error.tsx
"use client";

export default function GlobalError({ reset }: { reset: () => void }) {
    return (
        <html lang="en-IN">
            <body
                style={{
                    margin: 0,
                    minHeight: "100svh",
                    display: "grid",
                    placeItems: "center",
                    background: "#000",
                    color: "#f4f4f1",
                    fontFamily: "system-ui, -apple-system, 'Segoe UI', Arial, sans-serif",
                }}
            >
                <main style={{ padding: 24, textAlign: "center" }}>
                    <h1 style={{ margin: "0 0 12px", fontSize: "2rem", fontWeight: 500 }}>
                        Something went wrong
                    </h1>
                    <p style={{ margin: "0 0 24px", color: "#d0d0cc" }}>
                        An unexpected error occurred. Please try again.
                    </p>
                    <button
                        type="button"
                        onClick={reset}
                        style={{
                            height: 48,
                            padding: "0 28px",
                            border: 0,
                            borderRadius: 999,
                            background: "#f4f4f1",
                            color: "#000",
                            font: "600 0.95rem system-ui, sans-serif",
                            cursor: "pointer",
                        }}
                    >
                        Try again
                    </button>
                </main>
            </body>
        </html>
    );
}