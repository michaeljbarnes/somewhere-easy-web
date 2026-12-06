import Link from "next/link";
import type { ReactNode } from "react";
import { opening, type Fact } from "@/lib/editorial";
import type { Photo as PhotoData } from "@/lib/photos";
import { Credit, Pic } from "./Pic";

// The Field Guide's small parts. One grotesque does the reading and, squeezed
// narrow and heavy, the big names. A typewriter labels things. A felt-tip hand
// writes the odd note a friend would add in the margin.
//
// House rules: reading text is 16px or larger and labels never go under 14px;
// anything you can tap is at least 44px tall; a page uses at most two of the
// notebook devices (stamp, hand note, taped print, sketch map, highlighter).
// Each device carries a `data-device` attribute so a page's count can be checked.

export const label = "font-type text-[0.875rem] leading-snug tracking-[0.06em] uppercase";
export const small = "font-type text-[0.875rem] leading-normal text-soft";
export const hand = "font-hand leading-snug";
export const prose = "text-[1.0625rem] leading-[1.65] sm:text-[1.125rem]";
export const link = "underline decoration-[1.5px] underline-offset-[3px] hover:bg-sun";
/** A link that stands on its own line: tall enough to tap. */
export const tapLink = `${link} inline-flex min-h-11 items-center`;
export const wordmark = "font-display font-extrabold uppercase [font-stretch:75%] leading-[0.86] tracking-[-0.01em]";
export const title = "font-display text-[clamp(2rem,8.5vw,3.5rem)] leading-[1.02] font-extrabold tracking-[-0.02em] text-balance [font-stretch:80%]";
export const h2 = "font-display text-[clamp(1.6rem,6vw,2.125rem)] leading-[1.1] font-bold tracking-[-0.02em] text-balance [font-stretch:88%]";
export const h3 = "text-[1.25rem] leading-snug font-bold";
export const button =
  "inline-flex min-h-12 items-center justify-center gap-2 border-[1.5px] border-ink bg-ink px-5 text-base leading-tight font-semibold text-land hover:bg-sun hover:text-ink";
export const buttonQuiet =
  "inline-flex min-h-12 items-center justify-center gap-2 border-[1.5px] border-ink bg-land px-5 text-base leading-tight font-semibold hover:bg-sun";
export const field = "min-h-12 w-full border-[1.5px] border-ink bg-land px-3 text-[1.0625rem] placeholder:text-soft";

/**
 * A font size that makes a name fill its box. The box must be a container
 * (`@container`), so the name is sized by the column it sits in, not the screen.
 */
export function nameSize(name: string, cap = 9): string {
  const longest = Math.max(...name.split(" ").map((w) => w.length));
  return `min(${(88 / (longest * 0.56)).toFixed(1)}cqw, ${cap}rem)`;
}

/** A place's name, set as large as its column allows. */
export function BigName({ name, cap, className = "" }: { name: string; cap?: number; className?: string }) {
  return (
    <div className={`@container ${className}`}>
      <h1 className={wordmark} style={{ fontSize: nameSize(name, cap) }}>
        {name}
      </h1>
    </div>
  );
}

/** A rubber stamp: a ruled box, tilted a little. */
export function Stamp({ children, tone = "stamp", className = "" }: { children: ReactNode; tone?: "stamp" | "moss"; className?: string }) {
  const color = tone === "moss" ? "border-moss text-moss" : "border-stamp text-stamp";
  return (
    <span data-device="stamp" className={`inline-block -rotate-2 border-2 px-2.5 py-1.5 font-type text-[0.875rem] leading-none font-bold tracking-[0.1em] uppercase ${color} ${className}`}>
      {children}
    </span>
  );
}

/** A note in the felt-tip hand, the kind a friend adds in the margin. */
export function Note({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <p data-device="note" className={`${hand} text-[1.1875rem] text-stamp ${className}`}>
      {children}
    </p>
  );
}

type Shape = "aspect-[4/3]" | "aspect-[3/4]" | "aspect-[3/2]" | "aspect-square";

interface FigureProps {
  photo: PhotoData;
  sizes: string;
  shape?: Shape;
  lead?: boolean;
  max?: number;
  caption?: string;
  className?: string;
}

function Caption({ photo, caption }: { photo: PhotoData; caption?: string }) {
  return (
    <figcaption className={`${small} mt-2`}>
      <span className="block text-ink">{caption ?? photo.caption}.</span>
      <Credit photo={photo} />
    </figcaption>
  );
}

/** A photograph as a print taped into the notebook. One per page at most. */
export function Print({ photo, sizes, shape = "aspect-[4/3]", lead, max = 960, caption, className = "" }: FigureProps) {
  return (
    <figure data-device="print" className={className}>
      <div className="relative -rotate-1">
        <span aria-hidden className="absolute -top-2.5 left-1/2 z-10 h-5 w-[4.5rem] -translate-x-1/2 -rotate-3 bg-tape/90" />
        <div className="border border-ink/25 bg-land p-1.5 sm:p-2">
          <Pic photo={photo} sizes={sizes} lead={lead} max={max} className={`w-full ${shape}`} />
        </div>
      </div>
      <Caption photo={photo} caption={caption} />
    </figure>
  );
}

/** A photograph, plainly framed, with its caption and credit. */
export function Photo({ photo, sizes, shape = "aspect-[4/3]", lead, max = 960, caption, className = "" }: FigureProps) {
  return (
    <figure className={className}>
      <Pic photo={photo} sizes={sizes} lead={lead} max={max} className={`w-full border-[1.5px] border-ink ${shape}`} />
      <Caption photo={photo} caption={caption} />
    </figure>
  );
}

/** Where a photograph will go once we have one we are allowed to use. */
export function NoPhoto({ shape = "aspect-[4/3]", className = "", bare = false }: { shape?: Shape; className?: string; /** Too small for words. */ bare?: boolean }) {
  return (
    <div aria-hidden={bare || undefined} className={`grid place-items-center border-[1.5px] border-dashed border-pencil bg-sea/40 p-3 text-center ${shape} ${className}`}>
      {!bare && <span className={small}>Photo to come</span>}
    </div>
  );
}

/** The page's sheet of paper. Its parts are separated by space and a dashed rule. */
export function Sheet({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`-mx-4 divide-y divide-dashed divide-pencil border-y-[1.5px] border-ink bg-land px-4 sm:mx-0 sm:border-x-[1.5px] sm:px-10 lg:px-14 ${className}`}>
      {children}
    </div>
  );
}

/** One part of a page, with one job. */
export function Part({ id, title: heading, intro, children, className = "" }: { id: string; title: string; intro?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section aria-labelledby={id} className={`py-10 sm:py-14 ${className}`}>
      <h2 id={id} className={h2}>
        {heading}
      </h2>
      {intro && <p className={`${prose} mt-3 max-w-[42rem] text-soft`}>{intro}</p>}
      <div className="mt-6">{children}</div>
    </section>
  );
}

/** A list of big rows, each one a link. */
export function Rows({ children, className = "", ordered = false }: { children: ReactNode; className?: string; ordered?: boolean }) {
  const List = ordered ? "ol" : "ul";
  return <List className={`border-t-[1.5px] border-ink ${className}`}>{children}</List>;
}

export function RowLink({
  href,
  title: name,
  text,
  tag,
  n,
  tone = "ink",
  current = false,
}: {
  href: string;
  title: string;
  text?: ReactNode;
  /** A short typed label after the name, such as "Full guide". */
  tag?: string;
  /** A number that matches a pin on the map above. */
  n?: number;
  tone?: "ink" | "stamp";
  current?: boolean;
}) {
  return (
    <li className="border-b-[1.5px] border-ink">
      <Link href={href} aria-current={current ? "page" : undefined} className="-mx-2 flex min-h-16 items-center gap-3.5 px-2 py-3.5 hover:bg-sun">
        {n !== undefined && (
          <span aria-hidden className={`grid size-7 shrink-0 place-items-center rounded-full text-[0.875rem] leading-none font-bold text-land ${tone === "stamp" ? "bg-stamp" : "bg-ink"}`}>
            {n}
          </span>
        )}
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
            <span className="text-[1.25rem] leading-tight font-bold">{name}</span>
            {tag && <span className={`${label} text-soft`}>{tag}</span>}
          </span>
          {text && <span className="mt-1 block text-base leading-snug text-soft">{text}</span>}
        </span>
        <span aria-hidden className="text-[1.25rem] leading-none">
          →
        </span>
      </Link>
    </li>
  );
}

/** Facts as a plain list: the label, then the answer. */
export function Facts({ facts, className = "" }: { facts: Fact[]; className?: string }) {
  return (
    <dl className={`border-t border-dashed border-pencil ${className}`}>
      {facts.map((f) => (
        <div key={f.label} className="gap-x-6 border-b border-dashed border-pencil py-3 sm:grid sm:grid-cols-[11rem_1fr]">
          <dt className={`${label} text-soft sm:pt-0.5`}>{f.label}</dt>
          <dd className="mt-0.5 text-[1.0625rem] leading-snug sm:mt-0">{f.value}</dd>
        </div>
      ))}
    </dl>
  );
}

/** The short answer, with a highlighter stroke under its first sentence. */
export function Lead({ text, className = "" }: { text: string; className?: string }) {
  const [first, rest] = opening(text);
  return (
    <p className={`text-[1.25rem] leading-[1.5] sm:text-[1.375rem] ${className}`}>
      <span data-device="mark" className="mark">
        {first}
      </span>{" "}
      {rest}
    </p>
  );
}

/** A plain bulleted list in reading type. */
export function Bullets({ items, className = "" }: { items: ReactNode[]; className?: string }) {
  return (
    <ul className={`${prose} max-w-[42rem] list-disc space-y-2 pl-5 marker:text-pencil ${className}`}>
      {items.map((x, i) => (
        <li key={i}>{x}</li>
      ))}
    </ul>
  );
}

/** A quiet note that the words are samples. */
export function SampleNote({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <p className={`${small} ${className}`}>{children}</p>;
}
