// src/hooks/useLightbox.ts
"use client";

import { useCallback, useState } from "react";
import type { Photo } from "@/types/gallery";

interface LightboxState {
  photos: Photo[];
  index: number;
  open: boolean;
}

export function useLightbox() {
  const [state, setState] = useState<LightboxState>({ photos: [], index: 0, open: false });

  const openAt = useCallback((photos: Photo[], index: number) => {
    setState({ photos, index, open: true });
  }, []);

  const close = useCallback(() => {
    setState((s) => ({ ...s, open: false }));
  }, []);

  return { ...state, openAt, close };
}