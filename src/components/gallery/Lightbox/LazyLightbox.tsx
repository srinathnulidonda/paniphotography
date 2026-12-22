// src/components/gallery/Lightbox/LazyLightbox.tsx
"use client";

import dynamic from "next/dynamic";
import { useEffect } from "react";
import type { Photo } from "@/types/gallery";

interface LazyLightboxProps {
    photos: Photo[];
    index: number;
    open: boolean;
    onClose: () => void;
}

const Lightbox = dynamic(() => import("./Lightbox"), { ssr: false });

export default function LazyLightbox(props: LazyLightboxProps) {
    useEffect(() => {
        if (typeof window.requestIdleCallback === "function") {
            const id = window.requestIdleCallback(() => void import("./Lightbox"));
            return () => window.cancelIdleCallback(id);
        }
        const t = window.setTimeout(() => void import("./Lightbox"), 1500);
        return () => window.clearTimeout(t);
    }, []);

    return props.open ? <Lightbox {...props} /> : null;
}