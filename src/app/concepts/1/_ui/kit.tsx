import Link from "next/link";
import type { ReactNode } from "react";
import type { Destination, TabKey } from "@/lib/types";
import { ancestry } from "../../_shared/content";
import { chatInvite, type Chapter, type Fact } from "../../_shared/editorial";
import { cChat, cGuide } from "../../_shared/paths";
import { Credit, Pic } from "../../_shared/Pic";
import type { Photo } from "../../_shared/photos";

// The Sunday Supplement's small parts. Three faces do all the work: a display
// serif for titles, a text serif for reading, and a grotesque for the small
// capitals that label things.

export const label = "font-s-label text-[11px] leading-tight font-semibold tracking-[0.18em] uppercase";
export const link = "underline decoration-1 underline-offset-[3px] hover:decoration-2";
export const prose = "font-s-text text-[1.0625rem] leading-[1.7] sm:text-[1.125rem]";

/** Each guide prints in its own ink: red for Italy's cities, blue for Britain, green for the hubs. */
export function inkOf(d: Destination): "red" | "blue" | "green" {
  const chain = ancestry(d).map((x) => x.slug);
  if (chain.includes("united-kingdom")) return "blue";
  if (d.level === "world-region" || d.level === "country") return "green";
  return chain.includes("italy") ? "red" : "green";
}

export function Kicker({ children, className = "", plain = false }: { children: ReactNode; className?: string; plain?: boolean }) {
  return <p className={`${label} ${plain ? "text-s-soft" : "text-(--accent)"} ${className}`}>{children}</p>;
}

/** The trail back up the guides, in small capitals, like a section slug at the top of a magazine page. */
export function Crumbs({ d, here, center = false }: { d: Destination; here?: string; center?: boolean }) {
  const chain = ancestry(d);
  return (
    <nav aria-label="Breadcrumb">
      <ol className={`${label} flex flex-wrap gap-x-2 gap-y-1 text-s-soft ${center ? "justify-center" : ""}`}>
        <li>
          <Link href="/concepts/1" className="inline-block py-1 hover:text-s-ink hover:underline">
            Guides
          </Link>
        </li>
        {chain.map((x, i) => {
          const last = i === chain.length - 1 && !here;
          return (
            <li key={x.slug} className="flex items-baseline gap-x-2">
              <span aria-hidden>/</span>
              {last ? (
                <span aria-current="page" className="py-1 text-(--accent)">
                  {x.name}
                </span>
              ) : (
                <Link href={cGuide(1, x)} className="inline-block py-1 hover:text-s-ink hover:underline">
                  {x.name}
                </Link>
              )}
            </li>
          );
        })}
        {here && (
          <li className="flex items-baseline gap-x-2">
            <span aria-hidden>/</span>
            <span aria-current="page" className="py-1 text-(--accent)">
              {here}
            </span>
          </li>
        )}
      </ol>
    </nav>
  );
}

/** A photograph with its caption and credit set underneath, never on top. */
export function Figure({
  photo,
  sizes,
  shape = "aspect-[3/2]",
  lead = false,
  max,
  caption,
  className = "",
}: {
  photo: Photo;
  sizes: string;
  shape?: string;
  lead?: boolean;
  max?: number;
  caption?: string;
  className?: string;
}) {
  return (
    <figure className={className}>
      <Pic photo={photo} sizes={sizes} lead={lead} max={max} className={`w-full ${shape}`} />
      <figcaption className="mt-2 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5 font-s-label text-[12px] leading-snug text-s-soft">
        <span>{caption ?? photo.caption}</span>
        <Credit photo={photo} className="text-[11px]" />
      </figcaption>
    </figure>
  );
}

/** The chapter list. One entry per tab, each a real page of its own. */
export function Contents({ d, chapters, current }: { d: Destination; chapters: Chapter[]; current: TabKey }) {
  return (
    <nav aria-label={`${d.name} guide chapters`}>
      <p className={`${label} border-t-2 border-s-ink pt-2`}>In this guide</p>
      <ol className="mt-2 grid grid-cols-2 gap-x-4 lg:grid-cols-1">
        {chapters.map((c) => {
          const on = c.tab === current;
          return (
            <li key={c.tab} className="border-b border-s-rule">
              <Link
                href={cGuide(1, d, c.tab)}
                aria-current={on ? "page" : undefined}
                className={`flex items-baseline gap-2.5 py-2 font-s-text text-[0.95rem] leading-tight ${on ? "text-(--accent)" : "hover:text-(--accent)"}`}
              >
                <span className="font-s-label text-[11px] font-semibold tracking-[0.08em] tabular-nums">{c.no}</span>
                <span className={on ? "font-semibold" : ""}>{c.label}</span>
              </Link>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/** The facts at a glance, set as a plain list. */
export function Glance({ facts, title = "At a glance" }: { facts: Fact[]; title?: string }) {
  return (
    <section aria-label={title}>
      <p className={`${label} border-t-2 border-s-ink pt-2`}>{title}</p>
      <dl className="mt-1">
        {facts.map((f) => (
          <div key={f.label} className="border-b border-s-rule py-2">
            <dt className="font-s-label text-[11px] font-semibold tracking-[0.12em] text-s-soft uppercase">{f.label}</dt>
            <dd className="mt-0.5 font-s-text text-[0.95rem] leading-snug">{f.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

/** A section heading: small capitals over a display-serif title. */
export function SectionHead({ kicker, title, id, className = "" }: { kicker?: string; title: string; id?: string; className?: string }) {
  return (
    <div className={className}>
      {kicker && <Kicker>{kicker}</Kicker>}
      <h2 id={id} className="mt-2 font-s-display text-[clamp(1.75rem,6vw,2.5rem)] leading-[1.08] font-medium tracking-[-0.01em] text-balance">
        {title}
      </h2>
    </div>
  );
}

export function More({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className={`${label} inline-flex items-center gap-2 border-b border-s-ink pt-2 pb-1 hover:border-(--accent) hover:text-(--accent)`}>
      {children} <span aria-hidden>→</span>
    </Link>
  );
}

/**
 * The invitation to chat. It stays small: one line, one field. Sending the form
 * opens the existing chat with the question already asked.
 */
export function AskUs({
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
  /** What the chat is about, when it isn't just the place. */
  about?: string;
  starters?: string[];
}) {
  const inv = chatInvite(d, tab);
  const chat = cChat(1, d.slug);
  return (
    <aside id={id} aria-labelledby={`${id}-title`} className={`scroll-mt-6 border-y border-s-ink bg-s-wash px-5 py-6 sm:px-7 ${className}`}>
      <Kicker>Chat with us about {about ?? d.name}</Kicker>
      <h2 id={`${id}-title`} className="mt-2 font-s-display text-[1.75rem] leading-tight font-medium">
        {inv.title}
      </h2>
      <p className="mt-2 font-s-text text-[1rem] leading-relaxed text-s-soft">{inv.line}</p>
      <form action={chat} method="get" className="mt-4 flex flex-wrap items-end gap-x-3 gap-y-3">
        <div className="min-w-0 flex-[1_1_14rem]">
          <label htmlFor={`${id}-q`} className="sr-only">
            Your question about {d.name}
          </label>
          <input
            id={`${id}-q`}
            name="q"
            required
            maxLength={300}
            placeholder={inv.placeholder}
            className="w-full border-b border-s-ink bg-transparent py-2 font-s-text text-[1.0625rem] placeholder:text-s-soft"
          />
        </div>
        <button type="submit" className={`${label} bg-s-ink px-4 py-3 text-s-paper hover:bg-(--accent)`}>
          Start chatting
        </button>
      </form>
      <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-1 font-s-text text-[0.95rem] italic">
        {(starters ?? inv.starters).map((s) => (
          <li key={s}>
            <Link href={`${chat}?q=${encodeURIComponent(s)}`} className={`${link} inline-block py-1`}>
              {s}
            </Link>
          </li>
        ))}
      </ul>
    </aside>
  );
}

/** A quiet note that the words are samples. */
export function SampleNote({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <p className={`font-s-label text-[12px] leading-snug text-s-soft ${className}`}>{children}</p>;
}
