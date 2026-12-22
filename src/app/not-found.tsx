// src/app/not-found.tsx
import type { Metadata } from "next";
import BackButton from "@/components/ui/BackButton/BackButton";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false, follow: false },
  alternates: { canonical: null },
};

export default function NotFound() {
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
      <h1>Page not found</h1>
      <p style={{ margin: 0, color: "var(--mute)" }}>
        That page doesn’t exist. Head back to the portfolio.
      </p>
      <BackButton href="/" label="Back to home" />
    </main>
  );
}