import type { Metadata } from "next";
import Link from "next/link";
import type { Destination } from "@/lib/types";
import { CITIES } from "@/content/geo/cities";
import { guidePath } from "@/lib/content";
import { searchPath } from "@/lib/listings/paths";
import type { SearchParams } from "@/lib/listings/query";
import { repo } from "@/lib/listings/repository";
import { CATEGORIES } from "@/lib/listings/taxonomy";
import { count } from "@/lib/listings/text";
import { LISTING_CATEGORIES, type ListingCategory } from "@/lib/listings/types";
import { areaNames } from "@/lib/listings/view";
import { label, SampleNote, Sheet, tapLink, title } from "../kit";
import { CreditList } from "../Pic";
import { CategoryLinks, Choices, cityTrail, Crumbs, Pager, SearchBox } from "./parts";
import { ResultRow } from "./ResultRow";

// Search across everything we list in one city: things to do, food, stays and events together.

const one = (v: string | string[] | undefined): string => (Array.isArray(v) ? (v[0] ?? "") : (v ?? ""));

function read(params: SearchParams): { q: string; category?: ListingCategory; page: number } {
  const within = one(params.in);
  const page = Math.floor(Number(one(params.page)));
  return { q: one(params.q).trim().slice(0, 80), category: LISTING_CATEGORIES.find((c) => c === within), page: page >= 1 ? page : 1 };
}

const address = (d: Destination, q: string, category?: ListingCategory, page = 1): string => {
  const p = new URLSearchParams();
  if (q) p.set("q", q);
  if (category) p.set("in", category);
  if (page > 1) p.set("page", String(page));
  const query = p.toString();
  return query ? `${searchPath(d.slug)}?${query}` : searchPath(d.slug);
};

export function searchMetadata(d: Destination, params: SearchParams): Metadata {
  const { q } = read(params);
  const title = q ? `"${q}" in ${d.name}` : `Search ${d.name}`;
  return {
    title,
    description: `Search every thing to do, place to eat, place to stay and event we list in ${d.name}.`,
    alternates: { canonical: searchPath(d.slug) },
    // Search results are for people, not for search engines.
    robots: { index: false, follow: false },
  };
}

export async function SearchPage({ d, params }: { d: Destination; params: SearchParams }) {
  const { listings, map } = repo();
  const { q, category, page } = read(params);
  const geo = CITIES[d.slug];
  const names = areaNames(await map.areas(d.slug));
  const counts = await listings.counts(d.slug);
  const result = q ? await listings.list({ city: d.slug, category, q, page }) : undefined;
  const everywhere = result?.facets.categories.reduce((sum, c) => sum + c.count, 0) ?? 0;
  const now = new Date();
  return (
    <>
      <Crumbs links={cityTrail(d)} here="Search" path={searchPath(d.slug)} />
      <header className="pt-6 pb-8 sm:pt-9 sm:pb-10">
        <p className={`${label} text-soft`}>{d.name} · Search</p>
        <h1 className={`${title} mt-3`}>{q ? `“${q}” in ${d.name}` : `Search ${d.name}`}</h1>
        <SearchBox id="city-search" d={d} q={q} className="mt-5 max-w-[40rem]" />
      </header>
      <Sheet>
        {result ? (
          <section aria-labelledby="results" className="py-6 sm:py-10">
            <h2 id="results" className="sr-only">
              Results
            </h2>
            {everywhere > 0 && (
              <Choices
                loose
                name="Look in"
                options={[
                  { text: `Everything (${everywhere})`, href: address(d, q), on: !category },
                  ...result.facets.categories.filter((c) => c.count > 0).map((c) => ({ text: `${CATEGORIES[c.value as ListingCategory].label} (${c.count})`, href: address(d, q, c.value as ListingCategory), on: category === c.value })),
                ]}
              />
            )}
            <p role="status" className="mt-5 text-[1.0625rem] leading-snug">
              <strong>{count(result.total, "result", "results")}</strong>
              {result.pages > 1 && `, showing ${(result.page - 1) * result.perPage + 1} to ${(result.page - 1) * result.perPage + result.items.length}`}.
            </p>
            {result.items.length > 0 ? (
              <ol className="mt-6 max-w-[46rem] border-t-[1.5px] border-ink">
                {result.items.map((l) => (
                  <ResultRow key={l.id} l={l} names={names} symbol={geo.money} now={now} timeZone={geo.timeZone} withCategory={!category} />
                ))}
              </ol>
            ) : (
              <div className="mt-6 max-w-[34rem]">
                <p className="text-[1.25rem] leading-snug font-bold">We don&apos;t list anything by that name yet.</p>
                <p className="mt-2 text-[1.0625rem] leading-relaxed text-soft">Try a shorter word, a neighborhood, or a kind of place, such as &quot;museum&quot; or &quot;pizza&quot;. Or look through the full lists below.</p>
              </div>
            )}
            <CreditList photos={result.items.map((l) => l.photo)} className="mt-3 max-w-[46rem]" />
            <Pager page={result.page} pages={result.pages} href={(n) => address(d, q, category, n)} />
          </section>
        ) : (
          <section className="py-6 sm:py-10">
            <p className="max-w-[40rem] text-[1.125rem] leading-normal">Type a place, a dish, a neighborhood or a kind of place. We look across things to do, food and drink, stays and events at once.</p>
          </section>
        )}
        <section aria-labelledby="lists" className="py-8 sm:py-10">
          <h2 id="lists" className="text-[1.25rem] leading-snug font-bold">
            Or browse the full lists
          </h2>
          <CategoryLinks d={d} counts={counts} className="mt-1" />
          <Link href={guidePath(d)} className={`${tapLink} text-[1.0625rem]`}>
            Back to the {d.name} guide
          </Link>
        </section>
      </Sheet>
      <SampleNote className="mt-8 max-w-[44rem]">Sample listings. The places are real; the words are ours and have not been fact checked.</SampleNote>
    </>
  );
}
