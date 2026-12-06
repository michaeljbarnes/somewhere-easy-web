import Link from "next/link";
import { listingPath } from "@/lib/listings/paths";
import { CATEGORIES } from "@/lib/listings/taxonomy";
import type { Listing } from "@/lib/listings/types";
import { kindLine, monthsText, openLine, pickLine, priceLine, type AreaNames } from "@/lib/listings/view";
import { label, small } from "../kit";
import { Pic } from "../Pic";

// One listing in a list of results: what it is and where, its name, a line
// about it, and the facts people filter on. The whole row is the link.

export function ResultRow({
  l,
  names,
  symbol,
  now,
  timeZone,
  n,
  meters,
  withCategory = false,
}: {
  l: Listing;
  names: AreaNames;
  symbol: string;
  /** The moment the page was made, for "open now". Leave out on pages that are built ahead of time. */
  now?: Date;
  timeZone: string;
  /** A number that matches a pin on the map. */
  n?: number;
  /** How far away it is, in words, on a "nearby" list. */
  meters?: string;
  /** Say which category it is in, on lists that mix them. */
  withCategory?: boolean;
}) {
  const open = now ? openLine(l, now, timeZone) : undefined;
  const pick = pickLine(l);
  const facts = [meters, priceLine(l, symbol), l.when ? monthsText(l.when.months) : undefined, open].filter(Boolean);
  return (
    <li className="border-b-[1.5px] border-ink">
      <Link href={listingPath(l)} className="-mx-2 flex min-h-16 items-start gap-4 px-2 py-4 hover:bg-sun">
        {n !== undefined && (
          <span aria-hidden className={`mt-0.5 grid size-7 shrink-0 place-items-center rounded-full text-[0.875rem] leading-none font-bold text-land ${l.pick === "must" ? "bg-stamp" : "bg-ink"}`}>
            {n}
          </span>
        )}
        <span className="min-w-0 flex-1">
          <span className={`${label} block text-soft`}>
            {withCategory && `${CATEGORIES[l.category].label} · `}
            {kindLine(l, names)}
          </span>
          <span className="mt-1 block text-[1.25rem] leading-tight font-bold">{l.name}</span>
          <span className="mt-1 block text-base leading-snug text-soft">{l.short}</span>
          <span className={`${small} mt-2 block`}>
            {pick && <strong className="text-ink">{pick}. </strong>}
            {facts.join(" · ")}
          </span>
        </span>
        {l.photo && <Pic photo={l.photo} sizes="6rem" max={330} decorative className="aspect-square w-20 shrink-0 border-[1.5px] border-ink sm:w-24" />}
      </Link>
    </li>
  );
}
