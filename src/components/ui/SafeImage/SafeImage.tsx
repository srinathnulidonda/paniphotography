// src/components/ui/SafeImage/SafeImage.tsx
"use client";

import Image, { type ImageProps } from "next/image";
import { useState } from "react";
import { FALLBACK_SRC } from "@/lib/utils";

type SafeImageProps = ImageProps & { fallbackSrc?: string };

export default function SafeImage({
  src,
  fallbackSrc = FALLBACK_SRC,
  onError,
  alt,
  ...rest
}: SafeImageProps) {
  const [failedSrc, setFailedSrc] = useState<ImageProps["src"] | null>(null);
  const useFallback = failedSrc === src;

  return (
    <Image
      {...rest}
      alt={alt}
      src={useFallback ? fallbackSrc : src}
      onError={(e) => {
        if (src !== fallbackSrc) setFailedSrc(src);
        onError?.(e);
      }}
    />
  );
}
