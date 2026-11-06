// components/layout/shell.tsx
import type { ReactNode } from "react";
import { Footer } from "@/components/layout/footer";
import { Nav } from "@/components/layout/nav";

export function Shell({ children }: { children: ReactNode }) {
    return (
        <>
            <Nav />
            <main id="main-content" tabIndex={-1} className="outline-none">
                {children}
            </main>
            <Footer />
        </>
    );
}