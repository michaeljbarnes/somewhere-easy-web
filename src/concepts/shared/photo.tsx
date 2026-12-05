import { YES } from "@/concepts/shared/facts";
import type { Shot } from "@/concepts/shared/images";

export function Photo({
  shot,
  ratio = "aspect-[3/2]",
  priority = false,
  caption = YES,
  className = "",
  imgClassName = "",
}: {
  shot: Shot;
  ratio?: string;
  priority?: boolean;
  caption?: boolean;
  className?: string;
  imgClassName?: string;
}) {
  return (
    <figure className={className}>
      <div className={`${ratio} overflow-hidden bg-card`}>
        <img
          src={shot.src}
          alt={shot.alt}
          width={1800}
          height={1200}
          className={`h-full w-full object-cover ${imgClassName}`}
          loading={priority ? "eager" : "lazy"}
          decoding="async"
        />
      </div>
      {caption && (
        <figcaption className="mt-2 text-xs tracking-wide text-muted">
          {shot.caption} · Unsplash
        </figcaption>
      )}
    </figure>
  );
}
