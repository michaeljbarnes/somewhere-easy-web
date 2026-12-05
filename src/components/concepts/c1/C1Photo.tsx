import { PHOTOS, photoSrc, type PhotoKey } from "../photos";

export function C1Photo({
  photoKey,
  aspect = "aspect-[16/9]",
  width = 1400,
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
      <div className={`w-full overflow-hidden bg-[var(--c1-surface)] ${aspect}`}>
        <img
          src={photoSrc(photoKey, width)}
          alt={p.alt}
          loading={loadingMode}
          className="h-full w-full object-cover"
        />
      </div>
      <figcaption className="c1-ui mt-3 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 text-sm text-[var(--c1-muted)]">
        <span>{caption ?? p.caption}</span>
        <a
          href={p.sourceUrl}
          target="_blank"
          rel="noreferrer"
          className="shrink-0 underline decoration-[var(--c1-rule)] underline-offset-4 hover:text-[var(--c1-ink)]"
        >
          Photo: {p.author}
        </a>
      </figcaption>
    </figure>
  );
}
