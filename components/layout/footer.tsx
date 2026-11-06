// components/layout/footer.tsx
import { SITE } from "@/data/constant";

export async function Footer() {
    "use cache";

    const year = new Date().getFullYear();

    return (
        <footer className="text-sm text-muted">
            <div className="wrap pb-8 pt-7">
                © {year} {SITE.name}.
            </div>
        </footer>
    );
}