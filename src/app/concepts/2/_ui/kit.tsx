import Link from "next/link";
import type { ReactNode } from "react";
import type { Destination, TabKey } from "@/lib/types";
import { ancestry, isFullGuide } from "../../_shared/content";
import { chatInvite, type Chapter, type Fact } from "../../_shared/editorial";
import { MAPS } from "../../_shared/maps";
import { cChat, cGuide } from "../../_shared/paths";
import { Credit, Pic } from "../../_shared/Pic";
import type { Photo } from "../../_shared/photos";
import { Emblem } from "./Map";

// The Field Guide's small parts. One grotesque does the reading and, squeezed
// narrow and heavy, the big names. A typewriter labels things. A felt-tip hand
// writes the notes a friend would add in the margin.

export const type = "font-f-type text-[12px] leading-snug tracking-[0.06em] uppercase";
export const hand = "font-f-hand leading-snug";
export const prose = "text-[1.0625rem] leading-[1.65] sm:text-[1.125rem]";
export const link = "underline decoration-[1.5px] underline-offset-[3px] hover:bg-f-sun";
export const wordmark = "font-f-display font-extrabold uppercase [font-stretch:75%] leading-[0.86] tracking-[-0.01em]";
export const sheet = "border-[1.5px] border-f-ink bg-f-land";

/**
 * A font size that makes a name fill its box. The box must be a container
 * (`@container`), so the name is sized by the column it sits in, not the screen.
 */
export function nameSize(name: string, cap = 12): string {
  const longest = Math.max(...name.split(" ").map((w) => w.length));
  return `min(${(88 / (longest * 0.56)).toFixed(1)}cqw, ${cap}rem)`;
}

/** Which side of its pin a place's name is lettered on, so it lands on open water where it can. */
const LABEL_LEFT = new Set(["rome", "florence", "lisbon"]);
export const labelSide = (slug: string): "l" | "r" => (LABEL_LEFT.has(slug) ? "l" : "r");

/** Hand-drawn line icons, one per chapter. */
const ICONS: Record<string, ReactNode> = {
  "": (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M15.5 8.5l-2 5-5 2 2-5z" />
    </>
  ),
  "when-to-go": (
    <>
      <circle cx="12" cy="12" r="3.8" />
      <path d="M12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M5.6 18.4l1.8-1.8M16.6 7.4l1.8-1.8" />
    </>
  ),
  "things-to-do": (
    <>
      <path d="M12 21s-6.5-5.6-6.5-10.4a6.5 6.5 0 0 1 13 0C18.5 15.4 12 21 12 21z" />
      <circle cx="12" cy="10.5" r="2.2" />
    </>
  ),
  events: (
    <>
      <path d="M4.5 6.5h15v13h-15zM4.5 10.5h15M8.5 4v4M15.5 4v4" />
      <path d="M8.5 14.5h2M13.5 14.5h2" />
    </>
  ),
  "where-to-stay": (
    <>
      <path d="M4 11.5l8-6.5 8 6.5v8H4z" />
      <path d="M10 19.5v-5h4v5" />
    </>
  ),
  food: <path d="M7 3.5v6a2.5 2.5 0 0 0 5 0v-6M9.5 3.5v17M17 20.5v-8h-2.5c0-4 .8-6.5 2.5-9z" />,
  "getting-around": (
    <>
      <path d="M7 4h10a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM5 11h14M9 21l1.5-4M15 21l-1.5-4" />
      <path d="M8.5 14h.01M15.5 14h.01" />
    </>
  ),
  costs: <path d="M6.5 3.5h11v17l-2.75-2-2.75 2-2.75-2-2.75 2zM9.5 8h5M9.5 11.5h5M9.5 15h2.5" />,
  safety: <path d="M12 3.5l7 2.5v5c0 4.6-2.9 7.8-7 9.5-4.1-1.7-7-4.9-7-9.5V6zM9 12l2.2 2.2L15.2 10" />,
  reviews: <path d="M4.5 5h15v10.5h-9l-4 3.5v-3.5h-2z" />,
  chat: <path d="M4.5 5h15v10.5h-9l-4 3.5v-3.5h-2zM8.5 9h7M8.5 12h4.5" />,
};

export function Icon({ name, className = "size-5" }: { name: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={`shrink-0 fill-none stroke-current ${className}`} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      {ICONS[name] ?? ICONS[""]}
    </svg>
  );
}

/** A rubber stamp: a ruled box, tilted a little, in stamp red or moss green. */
export function Stamp({ children, tone = "stamp", className = "" }: { children: ReactNode; tone?: "stamp" | "moss" | "ink"; className?: string }) {
  const color = tone === "moss" ? "border-f-moss text-f-moss" : tone === "ink" ? "border-f-ink text-f-ink" : "border-f-stamp text-f-stamp";
  return (
    <span className={`inline-block -rotate-2 border-2 px-2 py-1 font-f-type text-[11px] leading-none font-bold tracking-[0.1em] uppercase ${color} ${className}`}>
      {children}
    </span>
  );
}

/** A note in the felt-tip hand, the kind a friend adds in the margin. */
export function Note({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <p className={`${hand} text-[1.0625rem] text-f-stamp ${className}`}>{children}</p>;
}

/** Where you are, typed along the top of the page. */
export function Crumbs({ d, here }: { d: Destination; here?: string }) {
  const chain = ancestry(d);
  return (
    <nav aria-label="Breadcrumb">
      <ol className={`${type} flex flex-wrap gap-x-2 text-f-soft`}>
        <li>
          <Link href="/concepts/2" className="inline-block py-1.5 hover:text-f-ink hover:underline">
            Guides
          </Link>
        </li>
        {chain.map((x, i) => {
          const last = i === chain.length - 1 && !here;
          return (
            <li key={x.slug} className="flex items-baseline gap-x-2">
              <span aria-hidden>›</span>
              {last ? (
                <span aria-current="page" className="py-1.5 font-bold text-f-ink">
                  {x.name}
                </span>
              ) : (
                <Link href={cGuide(2, x)} className="inline-block py-1.5 hover:text-f-ink hover:underline">
                  {x.name}
                </Link>
              )}
            </li>
          );
        })}
        {here && (
          <li className="flex items-baseline gap-x-2">
            <span aria-hidden>›</span>
            <span aria-current="page" className="py-1.5 font-bold text-f-ink">
              {here}
            </span>
          </li>
        )}
      </ol>
    </nav>
  );
}

const TILTS = ["-rotate-1", "rotate-[0.8deg]", "rotate-1", "-rotate-[0.7deg]"];

/** A photograph as a print taped into the notebook, with a typed caption and its credit. */
export function Print({
  photo,
  sizes,
  shape = "aspect-[4/3]",
  tilt = 0,
  lead = false,
  max = 960,
  caption,
  className = "",
}: {
  photo: Photo;
  sizes: string;
  /** Prints come in two shapes: 4 by 3 across, 3 by 4 upright. */
  shape?: "aspect-[4/3]" | "aspect-[3/4]" | "aspect-square";
  tilt?: number;
  lead?: boolean;
  max?: number;
  caption?: string;
  className?: string;
}) {
  return (
    <figure className={className}>
      <div className={`relative ${TILTS[tilt % TILTS.length]}`}>
        <span aria-hidden className="absolute -top-2.5 left-1/2 z-10 h-5 w-[4.5rem] -translate-x-1/2 -rotate-3 bg-f-tape/90" />
        <div className="border border-f-ink/25 bg-f-land p-1.5 sm:p-2">
          <Pic photo={photo} sizes={sizes} lead={lead} max={max} className={`w-full ${shape}`} />
        </div>
      </div>
      <figcaption className="mt-2.5 font-f-type text-[12px] leading-snug text-f-soft">
        <span className="text-f-ink">{caption ?? photo.caption}.</span> <Credit photo={photo} />
      </figcaption>
    </figure>
  );
}

/** The chapters as index tabs along the edge of the notebook. Each is a page of its own. */
export function Tabs({ d, chapters, current, id, label, className = "" }: { d: Destination; chapters: Chapter[]; current: TabKey; id?: string; label?: string; className?: string }) {
  return (
    <nav aria-label={label ?? `${d.name} guide chapters`} id={id} className={`scroll-mt-4 ${className}`}>
      <ol className="flex flex-wrap gap-x-1.5 gap-y-1.5">
        {chapters.map((c) => {
          const on = c.tab === current;
          return (
            <li key={c.tab}>
              <Link
                href={cGuide(2, d, c.tab)}
                aria-current={on ? "page" : undefined}
                className={`flex items-center gap-1.5 border-[1.5px] border-f-ink px-2.5 py-2 text-[0.875rem] leading-none font-medium ${
                  on ? "bg-f-ink text-f-land" : "bg-f-land hover:bg-f-sun"
                }`}
              >
                <Icon name={c.tab} className="size-4" />
                {c.label}
              </Link>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/** The facts at a glance, typed like an index card. */
export function Glance({ facts, title = "At a glance", className = "" }: { facts: Fact[]; title?: string; className?: string }) {
  return (
    <section aria-label={title} className={`${sheet} ${className}`}>
      <h2 className={`${type} border-b-[1.5px] border-f-ink px-4 py-2 font-bold`}>{title}</h2>
      <dl className="px-4 py-1">
        {facts.map((f) => (
          <div key={f.label} className="border-b border-dashed border-f-pencil py-2.5 last:border-b-0">
            <dt className={`${type} text-f-soft`}>{f.label}</dt>
            <dd className="mt-0.5 text-[0.975rem] leading-snug">{f.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export function Head({ kicker, title, id, className = "" }: { kicker?: string; title: string; id?: string; className?: string }) {
  return (
    <div className={className}>
      {kicker && <p className={`${type} text-f-soft`}>{kicker}</p>}
      <h2 id={id} className="mt-1.5 font-f-display text-[clamp(1.7rem,6vw,2.4rem)] leading-[1.05] font-bold tracking-[-0.02em] text-balance [font-stretch:88%]">
        {title}
      </h2>
    </div>
  );
}

export function More({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className="inline-flex items-center gap-2 border-[1.5px] border-f-ink bg-f-land px-3.5 py-2.5 text-[0.9375rem] leading-none font-semibold hover:bg-f-sun">
      {children} <span aria-hidden>→</span>
    </Link>
  );
}

const COVERS: Record<string, string> = {
  rome: "bg-f-stamp text-f-land",
  london: "bg-f-ink text-f-land",
  italy: "bg-f-moss text-f-land",
  "united-kingdom": "bg-f-ink text-f-land",
  france: "bg-f-shoal text-f-ink",
  portugal: "bg-f-sun text-f-ink",
};

/** A place's cover colors, for the small chips that stand in for it elsewhere. */
export const coverColors = (d: Destination) => COVERS[d.slug] ?? "bg-f-ink text-f-land";

/** Which map a place's cover emblem comes from: its own, or its country's with a dot on it. */
function emblemFor(d: Destination): { id: keyof typeof MAPS; spot?: { lat: number; lng: number } } | null {
  if (MAPS[d.slug]) return { id: d.slug };
  const country = ancestry(d).find((x) => x.level === "country");
  return country && MAPS[country.slug] ? { id: country.slug, spot: d.coordinates } : null;
}

/**
 * A pocket-guide cover: a block of one color, the name set as large as it will go,
 * and the place's coastline or river as the only drawing.
 */
export function Cover({ d, className = "", no }: { d: Destination; className?: string; no?: string }) {
  const full = isFullGuide(d);
  const hub = d.level === "world-region" || d.level === "country";
  const words = d.name.split(" ");
  const longest = Math.max(...words.map((w) => w.length));
  const size = Math.min(34, 78 / (longest * 0.6));
  const emblem = emblemFor(d);
  return (
    <div className={`@container ${className}`}>
      <div className={`relative flex aspect-[3/4] flex-col justify-between overflow-hidden border-[1.5px] border-f-ink p-[6cqw] ${COVERS[d.slug] ?? "bg-f-land text-f-ink"}`}>
        <p className="font-f-type text-[max(9px,3.6cqw)] leading-tight tracking-[0.08em] uppercase @max-[8.5rem]:invisible">
          Somewhere Easy
          <span className="block opacity-80">Field guide{no ? ` no. ${no}` : ""}</span>
        </p>
        {emblem && <Emblem id={emblem.id} spot={emblem.spot} className="absolute top-[14%] right-[-6%] h-[52%] w-[70%] opacity-90" />}
        <div className="relative">
          <p className={wordmark} style={{ fontSize: `${size.toFixed(1)}cqw` }}>
            {words.map((w) => (
              <span key={w} className="block">
                {w}
              </span>
            ))}
          </p>
          <p className="mt-[3cqw] font-f-type text-[max(9px,3.6cqw)] leading-tight tracking-[0.08em] uppercase @max-[8.5rem]:hidden">
            {hub ? "Country guide" : full ? "Full guide · 10 chapters" : "In brief"} · Sample
          </p>
        </div>
      </div>
    </div>
  );
}

/**
 * The invitation to chat: a slip of paper taped into the guide. One line, one
 * field. Sending it opens the existing chat with the question already asked.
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
  about?: string;
  starters?: string[];
}) {
  const inv = chatInvite(d, tab);
  const chat = cChat(2, d.slug);
  return (
    <aside id={id} aria-labelledby={`${id}-title`} className={`relative scroll-mt-6 ${className}`}>
      <span aria-hidden className="absolute -top-2.5 left-8 z-10 h-5 w-20 -rotate-2 bg-f-tape/90" />
      <div className={`${sheet} px-5 py-6 sm:px-7`}>
        <p className={`${type} flex items-center gap-2 text-f-soft`}>
          <Icon name="chat" className="size-4" />
          Chat with us about {about ?? d.name}
        </p>
        <h2 id={`${id}-title`} className={`${hand} mt-2 text-[1.75rem] font-semibold`}>
          <span className="f-mark">{inv.title}</span>
        </h2>
        <p className="mt-2 text-[1rem] leading-relaxed text-f-soft">{inv.line}</p>
        <form action={chat} method="get" className="mt-4 flex flex-wrap items-stretch gap-2">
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
              className="h-full w-full border-[1.5px] border-f-ink bg-f-land px-3 py-2.5 text-[1.0625rem] placeholder:text-f-soft"
            />
          </div>
          <button type="submit" className="border-[1.5px] border-f-ink bg-f-ink px-4 py-3 text-[0.9375rem] leading-none font-semibold text-f-land hover:bg-f-sun hover:text-f-ink">
            Start chatting
          </button>
        </form>
        <ul className={`${hand} mt-4 flex flex-wrap gap-x-5 gap-y-0.5 text-[1rem]`}>
          {(starters ?? inv.starters).map((s) => (
            <li key={s}>
              <Link href={`${chat}?q=${encodeURIComponent(s)}`} className={`${link} inline-block py-1.5`}>
                {s}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </aside>
  );
}

/** A quiet note that the words are samples. */
export function SampleNote({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <p className={`font-f-type text-[12px] leading-snug text-f-soft ${className}`}>{children}</p>;
}
