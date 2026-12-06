import type { ReactNode } from "react";
import { photoSrcSet, photoUrl, widthsFor, type Photo } from "@/lib/photos";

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
}

/**
 * A photograph served from its source at the size the slot needs. The slot
 * sets the shape (an aspect ratio on the class), and the photo is cropped to
 * fill it.
 */
export function Pic({ photo: p, sizes, className = "", lead = false, max, decorative = false }: PicProps) {
  const widths = widthsFor(p, max);
  return (
    // The pictures are hot-linked from Wikimedia Commons and credited, so the Next image optimizer is not used.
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
      className={`object-cover ${className}`}
    />
  );
}

const creditLink = "inline-flex min-h-11 items-center underline decoration-1 underline-offset-[3px] hover:bg-sun";

/** "Photo: Name, CC BY-SA 4.0", linked to the photo's own page, where the full license terms are. */
export function Credit({ photo: p, lead = "Photo" }: { photo: Photo; lead?: string }) {
  return (
    <a href={p.href} rel="noreferrer" className={creditLink}>
      {lead}: {p.by}, {p.license}
    </a>
  );
}

/** Credits for the small pictures on a page that carry no caption of their own. */
export function CreditList({ photos, className = "", summary = "Photo credits" }: { photos: (Photo | undefined)[]; className?: string; summary?: ReactNode }) {
  const seen = new Set<string>();
  const list = photos.filter((p): p is Photo => Boolean(p) && !seen.has(p!.key) && Boolean(seen.add(p!.key)));
  if (!list.length) return null;
  return (
    <details className={`font-type text-[0.875rem] leading-snug text-soft ${className}`}>
      <summary className="flex min-h-11 w-fit cursor-pointer items-center underline decoration-1 underline-offset-[3px] hover:bg-sun">
        {summary} ({list.length})
      </summary>
      <ul>
        {list.map((p) => (
          <li key={p.key}>
            <Credit photo={p} lead={p.caption} />
          </li>
        ))}
      </ul>
    </details>
  );
}
