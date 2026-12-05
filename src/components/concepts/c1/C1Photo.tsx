import { PHOTOS, photoSrc, type PhotoKey } from "../photos";

export function C1Photo({
  photoKey,
  aspect = "aspect-[16/10]",
  width = 1200,
  caption,
  captionMode = "shown",
  loadingMode = "lazy",
}: {
  photoKey: PhotoKey;
  aspect?: string;
  width?: number;
  caption?: string;
  captionMode?: "shown" | "hidden";
  loadingMode?: "eager" | "lazy";
}) {
  const p = PHOTOS[photoKey];
  return (
    <figure className="m-0">
      <div className={`relative w-full overflow-hidden bg-[var(--c1-surface)] ${aspect}`}>
        <img
          src={photoSrc(photoKey, width)}
          alt={p.alt}
          loading={loadingMode}
          className="h-full w-full object-cover"
        />
      </div>
      {captionMode === "shown" && (
        <figcaption className="c1-ui mt-2.5 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 text-[11px] leading-relaxed text-[var(--c1-muted)]">
          <span>{caption ?? p.caption}</span>
          <a
            href={p.sourceUrl}
            target="_blank"
            rel="noreferrer"
            className="shrink-0 text-[10px] uppercase tracking-[0.08em] text-[var(--c1-muted)] underline decoration-[var(--c1-rule)] underline-offset-2 hover:text-[var(--c1-ink)]"
          >
            Photo: {p.author} / Unsplash
          </a>
        </figcaption>
      )}
    </figure>
  );
}
