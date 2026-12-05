import Link from "next/link";
import type { ReactNode } from "react";
import type { Destination, TabKey } from "@/lib/types";
import { ancestry, isFullGuide } from "../../_shared/content";
import { chatInvite, type Chapter, type Fact } from "../../_shared/editorial";
import { cChat, cGuide } from "../../_shared/paths";
import { Credit, Pic } from "../../_shared/Pic";
import { guidePhoto, type Photo } from "../../_shared/photos";

// The Postcard's small parts. One geometric sans does everything: thin, widely
// spaced capitals for the names of places, small capitals for labels and a
// plain reading weight for the words. Pictures are never written on.

export const caps = "text-[11.5px] leading-snug font-medium tracking-[0.2em] uppercase";
export const prose = "text-[1.0625rem] leading-[1.7] sm:text-[1.125rem]";
export const lede = "text-[1.25rem] leading-[1.5] font-light sm:text-[1.4rem]";
export const link = "underline decoration-p-brass decoration-1 underline-offset-[5px] hover:text-p-brass";
export const name = "font-extralight uppercase tracking-[0.12em] leading-[1.02]";
export const wrap = "mx-auto w-full max-w-[76rem] px-5 sm:px-8";
export const h2 = "text-[clamp(1.75rem,6.4vw,2.6rem)] leading-[1.12] font-light tracking-[-0.01em] text-balance";
export const h3 = "text-[1.3rem] leading-snug font-normal";
export const small = "text-[12.5px] leading-snug text-p-mist";

/**
 * A font size that lets a name in spaced capitals fill its box. The box must be
 * a container (`@container`), so the name is sized by its column, not the screen.
 */
export function nameSize(text: string, cap = 11): string {
  const longest = Math.max(...text.split(" ").map((w) => w.length));
  return `min(${(90 / (longest * 0.82)).toFixed(1)}cqw, ${cap}rem)`;
}

/** A place's name, as large as its column allows, one word to a line. */
export function BigName({ text, cap, as: As = "h1", className = "" }: { text: string; cap?: number; as?: "h1" | "h2" | "p"; className?: string }) {
  return (
    <div className={`@container ${className}`}>
      {/* The left padding balances the space the tracking leaves after the last letter. */}
      <As className={`${name} pl-[0.12em]`} style={{ fontSize: nameSize(text, cap) }}>
        {text.split(" ").map((w) => (
          <span key={w} className="block">
            {w}
          </span>
        ))}
      </As>
    </div>
  );
}

/** Where you are, in small capitals. */
export function Crumbs({ d, here, className = "" }: { d: Destination; here?: string; className?: string }) {
  const chain = ancestry(d);
  return (
    <nav aria-label="Breadcrumb" className={className}>
      <ol className={`${caps} flex flex-wrap justify-center gap-x-2.5 text-p-mist`}>
        <li>
          <Link href="/concepts/3" className="inline-block py-1.5 hover:text-p-bone hover:underline">
            Guides
          </Link>
        </li>
        {chain.map((x, i) => {
          const last = i === chain.length - 1 && !here;
          return (
            <li key={x.slug} className="flex items-baseline gap-x-2.5">
              <span aria-hidden>/</span>
              {last ? (
                <span aria-current="page" className="py-1.5 text-p-bone">
                  {x.name}
                </span>
              ) : (
                <Link href={cGuide(3, x)} className="inline-block py-1.5 hover:text-p-bone hover:underline">
                  {x.name}
                </Link>
              )}
            </li>
          );
        })}
        {here && (
          <li className="flex items-baseline gap-x-2.5">
            <span aria-hidden>/</span>
            <span aria-current="page" className="py-1.5 text-p-bone">
              {here}
            </span>
          </li>
        )}
      </ol>
    </nav>
  );
}

/** Where to hold the crop when a photograph is cut wide or tall, for the ones whose subject sits off centre. */
const HOLDS: Record<string, string> = {
  rome: "50% 18%",
  "rome-rooftops": "50% 25%",
  florence: "50% 34%",
  lisbon: "50% 20%",
  "amalfi-coast": "70% 50%",
};

/** The photograph that opens a page: edge to edge, nothing written on it, its caption underneath. */
export function Opener({
  photo,
  shape = "aspect-[4/5] sm:aspect-[16/9] lg:aspect-[21/9] xl:aspect-[3/1]",
  hold,
}: {
  photo: Photo;
  /** Guide openers are 4:5 on phones, 16:9 on tablets, 21:9 on laptops and 3:1 on wide screens, so the name stays in view under the picture. Chapter openers are shorter. */
  shape?: string;
  hold?: string;
}) {
  return (
    <figure>
      <Pic photo={photo} sizes="100vw" lead hold={hold ?? HOLDS[photo.key]} className={`w-full ${shape}`} />
      <figcaption className={`${wrap} ${small} flex flex-wrap justify-between gap-x-6 gap-y-0.5 pt-2.5`}>
        <span>{photo.caption}.</span>
        <Credit photo={photo} />
      </figcaption>
    </figure>
  );
}

/** A photograph at a fixed shape with a calm caption under it: what it is, and who took it. */
export function Shot({
  photo,
  shape,
  sizes,
  max = 1280,
  hold,
  caption,
  className = "",
}: {
  photo: Photo;
  shape: string;
  sizes: string;
  max?: number;
  hold?: string;
  caption?: string;
  className?: string;
}) {
  return (
    <figure className={className}>
      <Pic photo={photo} sizes={sizes} max={max} hold={hold} className={`w-full ${shape}`} />
      <figcaption className={`${small} mt-2.5`}>
        <span className="text-p-bone">{caption ?? photo.caption}.</span> <Credit photo={photo} />
      </figcaption>
    </figure>
  );
}

/** Four photographs hung like prints on a wall: a wide one, a tall one, a square and another wide one. */
export function Mosaic({ photos, className = "" }: { photos: Photo[]; className?: string }) {
  const slots = [
    { box: "col-span-2 md:col-span-7", shape: "aspect-[3/2]", sizes: "(min-width: 768px) 58vw, 100vw" },
    { box: "md:col-span-5", shape: "aspect-[4/5]", sizes: "(min-width: 768px) 42vw, 50vw" },
    { box: "md:col-span-5", shape: "aspect-[4/5] md:aspect-square", sizes: "(min-width: 768px) 42vw, 50vw" },
    { box: "col-span-2 md:col-span-7", shape: "aspect-[3/2]", sizes: "(min-width: 768px) 58vw, 100vw" },
  ];
  return (
    <div className={`grid grid-cols-2 gap-x-3 gap-y-7 md:grid-cols-12 md:items-end md:gap-x-6 md:gap-y-10 ${className}`}>
      {photos.slice(0, 4).map((p, i) => (
        <Shot key={p.key} photo={p} shape={slots[i].shape} sizes={slots[i].sizes} className={slots[i].box} />
      ))}
    </div>
  );
}

/** The chapters as a line of small capitals. Each is a page of its own. */
export function Tabs({ d, chapters, current, id, label, className = "" }: { d: Destination; chapters: Chapter[]; current: TabKey; id?: string; label?: string; className?: string }) {
  return (
    <nav aria-label={label ?? `${d.name} guide chapters`} id={id} className={`scroll-mt-4 border-y border-p-seam ${className}`}>
      <ol className={`${wrap} ${caps} flex flex-wrap justify-center gap-x-6 sm:gap-x-8`}>
        {chapters.map((c) => {
          const on = c.tab === current;
          return (
            <li key={c.tab}>
              <Link
                href={cGuide(3, d, c.tab)}
                aria-current={on ? "page" : undefined}
                className={`-mb-px inline-block border-b py-3.5 ${on ? "border-p-brass text-p-brass" : "border-transparent text-p-mist hover:border-p-bone hover:text-p-bone"}`}
              >
                {c.label}
              </Link>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/** The plain block of facts every guide carries: travel information, set as a quiet table. */
export function Info({ facts, title = "Travel information", children, className = "" }: { facts: Fact[]; title?: string; children?: ReactNode; className?: string }) {
  return (
    <section aria-labelledby="info-title" className={`bg-p-coal ${className}`}>
      <div className={`${wrap} py-10 sm:py-14`}>
        <h2 id="info-title" className={`${caps} text-p-brass`}>
          {title}
        </h2>
        <dl className={`mt-5 grid gap-x-10 sm:grid-cols-2 ${facts.length % 3 && facts.length % 4 === 0 ? "lg:grid-cols-4" : "lg:grid-cols-3"}`}>
          {facts.map((f) => (
            <div key={f.label} className="border-t border-p-seam py-4">
              <dt className={`${caps} text-p-mist`}>{f.label}</dt>
              <dd className="mt-1.5 text-[1.125rem] leading-snug">{f.value}</dd>
            </div>
          ))}
        </dl>
        {children}
      </div>
    </section>
  );
}

export function Head({ kicker, title, id, className = "" }: { kicker?: string; title: string; id?: string; className?: string }) {
  return (
    <div className={className}>
      {kicker && <p className={`${caps} text-p-brass`}>{kicker}</p>}
      <h2 id={id} className={`${h2} ${kicker ? "mt-3" : ""}`}>
        {title}
      </h2>
    </div>
  );
}

export function More({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className={`${caps} inline-flex items-center gap-3 border border-p-mist px-5 py-4 hover:border-p-bone hover:bg-p-bone hover:text-p-night`}>
      {children} <span aria-hidden>→</span>
    </Link>
  );
}

/** A guide as a picture you can step into, with its name and one line under it. */
export function GuideTile({
  d,
  shape,
  sizes,
  className = "",
  as: As = "h3",
  brief = false,
}: {
  d: Destination;
  shape: string;
  sizes: string;
  className?: string;
  as?: "h2" | "h3";
  /** Leave the summary out, for small tiles. */
  brief?: boolean;
}) {
  const photo = guidePhoto(d.slug);
  const hub = d.level === "world-region" || d.level === "country";
  return (
    <div className={className}>
      <Link href={cGuide(3, d)} aria-hidden tabIndex={-1} className="block">
        <Pic photo={photo} sizes={sizes} max={1280} decorative className={`w-full ${shape}`} />
      </Link>
      <p className={`${caps} mt-4 text-p-brass`}>{hub ? "Country guide" : isFullGuide(d) ? "Full guide" : "In brief"}</p>
      <As className={`${name} mt-2 text-[clamp(1.5rem,6vw,2.1rem)]`}>
        <Link href={cGuide(3, d)} className="hover:text-p-brass">
          {d.name}
        </Link>
      </As>
      {!brief && <p className="mt-2 max-w-[34rem] text-[1.0625rem] leading-relaxed text-p-mist">{d.summary}</p>}
      <p className={`${small} mt-2`}>
        {photo.caption}. <Credit photo={photo} />
      </p>
    </div>
  );
}

function Postmark({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 124 64" aria-hidden className={`fill-none stroke-p-post ${className}`} strokeWidth="1.3">
      <circle cx="32" cy="32" r="27" />
      <circle cx="32" cy="32" r="18.5" />
      <path d="M64 20c7-5 11 5 18 0s11 5 18 0 11 5 18 0M64 32c7-5 11 5 18 0s11 5 18 0 11 5 18 0M64 44c7-5 11 5 18 0s11 5 18 0 11 5 18 0" strokeLinecap="round" />
      <text x="32" y="30.5" textAnchor="middle" className="fill-p-post stroke-none text-[6.5px] font-medium tracking-[0.08em]">
        SOMEWHERE
      </text>
      <text x="32" y="39.5" textAnchor="middle" className="fill-p-post stroke-none text-[6.5px] font-medium tracking-[0.08em]">
        EASY
      </text>
    </svg>
  );
}

/**
 * The invitation to chat, as the back of a postcard: our note and one line to
 * write on at the left, a stamp and a few ready questions at the right. Sending
 * it opens the existing chat with the question already asked.
 */
export function Postcard({
  d,
  tab = "",
  id = "ask",
  className = "",
  about,
  starters,
}: {
  d: Destination;
  tab?: TabKey;
  id?: string;
  className?: string;
  about?: string;
  starters?: string[];
}) {
  const inv = chatInvite(d, tab);
  const chat = cChat(3, d.slug);
  return (
    <aside id={id} aria-labelledby={`${id}-title`} data-card className={`scroll-mt-6 bg-p-card text-p-ink ${className}`}>
      <div className="grid gap-x-9 gap-y-7 px-5 py-7 sm:px-9 sm:py-9 md:grid-cols-[minmax(0,1.2fr)_1px_minmax(0,1fr)]">
        <div>
          <p className={`${caps} text-p-pen`}>Chat with us about {about ?? d.name}</p>
          <h2 id={`${id}-title`} className="mt-3 text-[clamp(1.75rem,6.5vw,2.4rem)] leading-[1.1] font-light tracking-[-0.01em]">
            {inv.title}
          </h2>
          <p className="mt-3 text-[1.0625rem] leading-relaxed text-p-pen">{inv.line}</p>
          <form action={chat} method="get" className="mt-6">
            <label htmlFor={`${id}-q`} className={`${caps} text-p-pen`}>
              Your question
            </label>
            <div className="mt-1 flex flex-wrap items-end gap-x-4 gap-y-4">
              <input
                id={`${id}-q`}
                name="q"
                required
                maxLength={300}
                placeholder={inv.placeholder}
                className="min-w-0 flex-[1_1_13rem] border-b-[1.5px] border-p-ink bg-transparent py-2.5 text-[1.125rem] placeholder:text-p-pen"
              />
              <button type="submit" className={`${caps} bg-p-ink px-5 py-4 text-p-card hover:bg-p-post`}>
                Start chatting
              </button>
            </div>
          </form>
        </div>
        <div aria-hidden className="hidden bg-p-ink/30 md:block" />
        <div>
          <div className="flex items-start justify-between gap-4">
            <p className={`${caps} pt-1 text-p-pen`}>Or start with one of these</p>
            <div aria-hidden className="flex shrink-0 items-start">
              <Postmark className="mt-3 -mr-6 h-11 w-[5.3rem] -rotate-6" />
              <span className="block w-14 border-2 border-dotted border-p-pen p-[3px]">
                <Pic photo={guidePhoto(d.slug)} sizes="3.5rem" max={330} decorative className="aspect-[3/4] w-full" />
              </span>
            </div>
          </div>
          <ul className="mt-3">
            {(starters ?? inv.starters).map((s) => (
              <li key={s} className="border-b border-p-ink/35">
                <Link href={`${chat}?q=${encodeURIComponent(s)}`} className="flex items-baseline justify-between gap-3 py-3 text-[1.0625rem] leading-snug hover:text-p-post">
                  {s} <span aria-hidden>→</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </aside>
  );
}

/** A quiet note that the words are samples. */
export function SampleNote({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <p className={`${small} ${className}`}>{children}</p>;
}
