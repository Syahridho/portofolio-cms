"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Skeleton } from "@/components/ui/skeleton";

interface CertificateImageProps {
  src: string;
  alt: string;
  priority?: boolean;
  sizes: string;
}

export function CertificateImage({
  src,
  alt,
  priority = false,
  sizes,
}: CertificateImageProps) {
  const [loaded, setLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      const img = imgRef.current;
      if (img && img.complete && img.naturalWidth > 0) {
        setLoaded(true);
      }
    }, 0);
    return () => clearTimeout(timer);
  }, [src]);

  if (hasError || !src) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-muted text-sm text-muted-foreground">
        No Image
      </div>
    );
  }

  return (
    <div key={src} className="relative h-full w-full overflow-hidden bg-muted">
      {!loaded && <Skeleton className="absolute inset-0 h-full w-full rounded-none" />}
      <Image
        ref={imgRef}
        src={src}
        alt={alt}
        fill
        sizes={sizes}
        priority={priority}
        loading={priority ? "eager" : "lazy"}
        onLoad={() => setLoaded(true)}
        onLoadingComplete={() => setLoaded(true)}
        onError={() => setHasError(true)}
        className={`object-cover transition-transform duration-300 group-hover:scale-105 ${
          loaded ? "opacity-100" : "opacity-0"
        }`}
      />
    </div>
  );
}
