import React from 'react';
import Image from 'next/image';

interface ArticleFigureProps {
  src: string;
  alt: string;
  caption?: string;
  priority?: boolean;
  width?: number;
  height?: number;
}

export function ArticleFigure({
  src,
  alt,
  caption,
  priority = false,
  width = 1200,
  height = 675,
}: ArticleFigureProps) {
  return (
    <figure className="my-6 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] overflow-hidden">
      <div className="relative w-full aspect-video bg-[#08090a]">
        <Image
          src={src}
          alt={alt}
          width={width}
          height={height}
          priority={priority}
          loading={priority ? undefined : 'lazy'}
          sizes="(max-width: 768px) 100vw, 896px"
          className="w-full h-full object-cover"
        />
      </div>
      {caption && (
        <figcaption className="px-4 py-3 text-xs text-[var(--text-muted)] border-t border-[var(--border-hairline)] bg-[var(--bg-canvas)]/60">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}
