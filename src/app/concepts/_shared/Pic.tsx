import type { ReactNode } from "react";
import { creditText, licenseUrl, photoSrcSet, photoUrl, widthsFor, type Photo } from "./photos";

interface PicProps {
  photo: Photo;
  /** The CSS width the picture takes up, so the browser picks the smallest file that fits. */
  sizes: string;
  className?: string;
  /** Only for the one picture at the top of a page. */
  lead?: boolean;
  /** Widest file to offer. Small slots never need the big ones. */
  max?: number;
  /** For a picture that only repeats what the text beside it says. */
  decorative?: boolean;
  /** Where to hold the crop, as a CSS object-position. */
  hold?: string;
}

/**
 * A photograph served from its source at the size the slot needs. The slot
 * sets the shape (an aspect ratio on the wrapper or the class), and the photo
 * is cropped to fill it.
 */
export function Pic({ photo: p, sizes, className = "", lead = false, max, decorative = false, hold }: PicProps) {
  const widths = widthsFor(p, max);
  return (
    // The pictures are hot-linked from their source and credited, so the Next image optimizer is not used.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={photoUrl(p, widths[Math.min(1, widths.length - 1)])}
      srcSet={photoSrcSet(p, max)}
      sizes={sizes}
      width={p.w}
      height={p.h}
      alt={decorative ? "" : p.alt}
      loading={lead ? "eager" : "lazy"}
      fetchPriority={lead ? "high" : undefined}
      decoding="async"
      style={hold ? { objectPosition: hold } : undefined}
      className={`object-cover ${className}`}
    />
  );
}

/** "Photo: Name, CC BY-SA 4.0", linked to the photo's own page and its license. */
export function Credit({ photo: p, className = "", label = "Photo" }: { photo: Photo; className?: string; label?: string }) {
  return (
    <span className={className}>
      {label}:{" "}
      <a href={p.href} rel="noreferrer" className="underline decoration-1 underline-offset-2 hover:no-underline">
        {p.by}
      </a>
      ,{" "}
      <a href={licenseUrl(p.license)} rel="noreferrer license" className="whitespace-nowrap underline decoration-1 underline-offset-2 hover:no-underline">
        {p.license}
      </a>
    </span>
  );
}

/** Credits for the small pictures on a page that carry no caption of their own. */
export function CreditList({ photos, className = "", summary = "Photo credits" }: { photos: (Photo | undefined)[]; className?: string; summary?: ReactNode }) {
  const seen = new Set<string>();
  const list = photos.filter((p): p is Photo => Boolean(p) && !seen.has(p!.key) && Boolean(seen.add(p!.key)));
  if (!list.length) return null;
  return (
    <details className={className}>
      <summary className="cursor-pointer py-1">
        {summary} ({list.length})
      </summary>
      <ul className="mt-2 leading-6">
        {list.map((p) => (
          <li key={p.key}>
            {p.caption}: <Credit photo={p} label="photo" />
          </li>
        ))}
      </ul>
    </details>
  );
}

export { creditText };
