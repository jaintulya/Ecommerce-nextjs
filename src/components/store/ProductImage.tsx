"use client";

import { useState } from "react";
import Image from "next/image";

interface ProductImageProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
  priority?: boolean;
}

export default function ProductImage({
  src,
  alt,
  className = "object-cover",
  fallbackLabel,
  priority = false,
}: ProductImageProps) {
  const [hasError, setHasError] = useState(false);

  if (!src || hasError) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center bg-zinc-100 text-zinc-500 p-4 text-center">
        <span className="text-2xl font-extrabold text-zinc-700">
          {(fallbackLabel || alt || "N").charAt(0).toUpperCase()}
        </span>
        <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-400 mt-1 line-clamp-1">
          {fallbackLabel || alt}
        </span>
      </div>
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      fill
      priority={priority}
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
