"use client";

import { useState } from "react";
import Image from "next/image";

export function StoryArtwork({ src, className, alt = "", priority = false }: {
  src: string;
  className: string;
  priority?: boolean;
  alt?: string;
}) {
  const [loaded, setLoaded] = useState(false);

  return (
    <span className={className} aria-hidden={!alt || undefined}>
      {!loaded && <span className="story-artwork-skeleton skeleton-block" />}
      <Image src={src} alt={alt} fill unoptimized preload={priority}
        onLoad={() => setLoaded(true)} onError={() => setLoaded(true)} />
    </span>
  );
}
