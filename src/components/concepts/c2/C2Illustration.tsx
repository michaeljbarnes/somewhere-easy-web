import { PHOTOS, photoSrc, type PhotoKey } from "../photos";

/** Clean, unobstructed rounded photograph with calm caption + Unsplash credit. */
export function C2PhotoFrame({
  photoKey,
  aspect = "aspect-[16/10]",
  width = 1200,
  caption,
  loadingMode = "lazy",
}: {
  photoKey: PhotoKey;
  aspect?: string;
  width?: number;
  caption?: string;
  loadingMode?: "eager" | "lazy";
}) {
  const p = PHOTOS[photoKey];
  return (
    <figure className="m-0">
      <div className={`w-full overflow-hidden rounded-3xl bg-[var(--c2-tint)] ${aspect}`}>
        <img
          src={photoSrc(photoKey, width)}
          alt={p.alt}
          loading={loadingMode}
          className="h-full w-full object-cover"
        />
      </div>
      <figcaption className="mt-3 flex flex-wrap items-baseline justify-between gap-2 px-1 text-sm text-[var(--c2-muted)]">
        <span>{caption ?? p.caption}</span>
        <a
          href={p.sourceUrl}
          target="_blank"
          rel="noreferrer"
          className="shrink-0 underline decoration-[var(--c2-border)] underline-offset-4 hover:text-[var(--c2-forest)]"
        >
          Photo: {p.author}
        </a>
      </figcaption>
    </figure>
  );
}
