"use client";

import { useEffect, useRef, useState } from "react";
import Image, { type ImageProps } from "next/image";
import { ImageOff } from "lucide-react";

/**
 * Next.js optimiza las imágenes remotas desde el servidor con un timeout fijo
 * de 7 segundos. Las descargas desde Supabase Storage pueden superarlo y
 * provocar errores 504 ("upstream image response timed out").
 *
 * Las imágenes remotas se sirven directamente desde su CDN y las locales
 * siguen usando el optimizador de Next.js.
 *
 * Además muestra un indicador mientras la imagen carga y un icono si falla.
 */
export function AppImage({
  src,
  alt,
  unoptimized,
  fill,
  onLoad,
  onError,
  ...props
}: ImageProps) {
  const isRemote = typeof src === "string" && /^https?:\/\//i.test(src);
  const srcKey =
    typeof src === "string"
      ? src
      : "default" in src
        ? src.default.src
        : src.src;
  const [loadedSrc, setLoadedSrc] = useState<string | null>(null);
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const imgRef = useRef<HTMLImageElement>(null);

  // Si la imagen ya estaba en caché antes de hidratar, onLoad no se dispara.
  useEffect(() => {
    const img = imgRef.current;
    if (!img?.complete) return;

    if (img.naturalWidth > 0) {
      setLoadedSrc(srcKey);
    } else {
      setFailedSrc(srcKey);
    }
  }, [srcKey]);

  const isLoading = loadedSrc !== srcKey && failedSrc !== srcKey;
  const hasError = failedSrc === srcKey;

  const image = (
    <Image
      {...props}
      ref={imgRef}
      fill={fill}
      src={src}
      alt={alt}
      unoptimized={unoptimized || isRemote}
      onLoad={(event) => {
        setLoadedSrc(srcKey);
        onLoad?.(event);
      }}
      onError={(event) => {
        setFailedSrc(srcKey);
        onError?.(event);
      }}
    />
  );

  const statusOverlay = isLoading ? (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 flex items-center justify-center"
    >
      <span className="size-4 animate-spin rounded-full border-2 border-stone-300 border-t-[#b80035] sm:size-5" />
    </span>
  ) : hasError ? (
    <span
      role="img"
      aria-label="Imagen no disponible"
      className="pointer-events-none absolute inset-0 flex items-center justify-center bg-muted/60 text-stone-400"
    >
      <ImageOff size={18} aria-hidden="true" />
    </span>
  ) : null;

  if (fill) {
    return (
      <>
        {image}
        {statusOverlay}
      </>
    );
  }

  return (
    <span className="relative inline-block">
      {image}
      {statusOverlay}
    </span>
  );
}
