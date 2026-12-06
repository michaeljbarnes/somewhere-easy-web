import Link from "next/link";
import type { ReactNode } from "react";
import type { Destination } from "@/lib/types";
import { ancestry, guidePath } from "@/lib/content";
import { browsePath, searchPath } from "@/lib/listings/paths";
import { CATEGORIES } from "@/lib/listings/taxonomy";
import { LISTING_CATEGORIES, type ListingCategory } from "@/lib/listings/types";
import { SITE_URL } from "@/lib/site";
import { Trail } from "../Chrome";
import { button, field, label, small, tapLink } from "../kit";

// Small parts the browse, search and listing pages share.

export interface Crumb {
  name: string;
  href: string;
}

/** The trail from "Guides" down to the city, then any further steps. */
export function cityTrail(d: Destination, more: Crumb[] = []): Crumb[] {
  return [{ name: "Guides", href: "/guides" }, ...ancestry(d).map((x) => ({ name: x.name, href: guidePath(x) })), ...more];
}

/** Breadcrumbs with their structured data. `here` is the page itself and is not a link. */
export function Crumbs({ links, here, path }: { links: Crumb[]; here: string; path: string }) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [...links, { name: here, href: path }].map((x, i) => ({ "@type": "ListItem", position: i + 1, name: x.name, item: `${SITE_URL}${x.href}` })),
  };
  return (
    <>
      <Trail links={links} here={here} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </>
  );
}

/** One search box for the whole city: it looks across things to do, food, stays and events. */
export function SearchBox({ id, d, q = "", className = "" }: { id: string; d: Destination; q?: string; className?: string }) {
  return (
    <form method="get" action={searchPath(d.slug)} role="search" className={`flex gap-2.5 ${className}`}>
      <div className="min-w-0 flex-1">
        <label htmlFor={id} className="sr-only">
          Search {d.name}
        </label>
        <input id={id} name="q" type="search" defaultValue={q} maxLength={80} placeholder={`Search ${d.name}`} className={field} />
      </div>
      <button type="submit" className={`${button} max-sm:px-4`}>
        Search
      </button>
    </form>
  );
}

/** A row of choices where one is on: the sort order, list or map, where to search. `loose` lets a long row wrap. */
export function Choices({ name, options, loose = false, className = "" }: { name: string; options: { text: string; href: string; on: boolean }[]; loose?: boolean; className?: string }) {
  return (
    <nav aria-label={name} className={`flex gap-2.5 ${loose ? "flex-col" : "items-center"} ${className}`}>
      <span className={`${label} text-soft ${loose ? "" : "max-sm:sr-only"}`}>{name}</span>
      <ul className={loose ? "flex flex-wrap gap-2" : "flex border-[1.5px] border-ink"}>
        {options.map((o) => (
          <li key={o.text} className={loose ? "border-[1.5px] border-ink" : "border-l-[1.5px] border-ink first:border-l-0"}>
            <Link href={o.href} scroll={false} aria-current={o.on || undefined} className={`flex min-h-11 items-center px-3.5 text-base leading-none font-semibold whitespace-nowrap ${o.on ? "bg-ink text-land" : "hover:bg-sun"}`}>
              {o.text}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/** Links to every category's full list in a city, with how many each holds. */
export function CategoryLinks({ d, counts, skip, className = "" }: { d: Destination; counts: Record<ListingCategory, number>; skip?: ListingCategory; className?: string }) {
  return (
    <ul className={`flex flex-wrap gap-x-6 ${className}`}>
      {LISTING_CATEGORIES.filter((c) => c !== skip && counts[c] > 0).map((c) => (
        <li key={c}>
          <Link href={browsePath(d.slug, c)} className={`${tapLink} text-[1.0625rem] font-semibold`}>
            {CATEGORIES[c].label} ({counts[c]})
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** Previous and next page, and where you are. */
export function Pager({ page, pages, href }: { page: number; pages: number; href: (page: number) => string }) {
  if (pages <= 1) return null;
  const step = "inline-flex min-h-12 items-center justify-center gap-2 border-[1.5px] border-ink px-4 text-base leading-tight font-semibold";
  return (
    <nav aria-label="Pages" className="mt-8 flex flex-wrap items-center justify-between gap-3">
      {page > 1 ? (
        <Link href={href(page - 1)} rel="prev" className={`${step} bg-land hover:bg-sun`}>
          <span aria-hidden>←</span> Previous
        </Link>
      ) : (
        <span />
      )}
      <p className={small}>
        Page {page} of {pages}
      </p>
      {page < pages ? (
        <Link href={href(page + 1)} rel="next" className={`${step} bg-ink text-land hover:bg-sun hover:text-ink`}>
          Next <span aria-hidden>→</span>
        </Link>
      ) : (
        <span />
      )}
    </nav>
  );
}

/** A filter that is switched on, as a link that switches it off. */
export function Chip({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} scroll={false} className="inline-flex min-h-11 items-center gap-2 border-[1.5px] border-ink bg-land px-3 text-base leading-none hover:bg-sun">
      <span className="sr-only">Remove filter: </span>
      {children}
      <span aria-hidden className="text-[1.25rem] leading-none">
        ×
      </span>
    </Link>
  );
}
