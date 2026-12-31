import Image from 'next/image';

/**
 * A photograph set down as a PRINT — white border, a strip of tape, slightly crooked, with
 * its caption written on the border underneath.
 *
 * The caption sits on the border, never over the picture, so no scrim is painted across
 * SLAPPZ's photography. What goes in a caption is governed by CLAUDE.md § PHOTOGRAPHY: only
 * what can be read off the frame.
 */
export function Print({
  src,
  alt,
  rotate = '0deg',
  tape = '-3deg',
  aspect = 'aspect-4/5',
  sizes,
  className = '',
  children,
}: {
  src: string;
  alt: string;
  rotate?: string;
  tape?: string;
  aspect?: string;
  sizes: string;
  className?: string;
  children?: React.ReactNode;
}) {
  return (
    <figure
      className={`print ${className}`}
      style={{ '--r': rotate, '--tape': tape } as React.CSSProperties}
    >
      <div className={`relative overflow-hidden ${aspect}`}>
        <Image src={src} alt={alt} fill loading="lazy" sizes={sizes} className="object-cover" />
      </div>
      {children && <figcaption className="px-1 pb-4 pt-3">{children}</figcaption>}
    </figure>
  );
}
