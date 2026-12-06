import type { Metadata } from "next";
import Link from "next/link";
import type { Destination } from "@/lib/types";
import { CITIES } from "@/content/geo/cities";
import { MONTH_LONG, guidePath } from "@/lib/content";
import { lowerFirst } from "@/lib/editorial";
import { browsePath, listingPath } from "@/lib/listings/paths";
import { filterCount, readState, stateQuery, toQuery, withQuery, type BrowseState, type SearchParams } from "@/lib/listings/query";
import { repo } from "@/lib/listings/repository";
import { CATEGORIES, GOOD_FOR_LABELS, priceWords, type CategoryInfo } from "@/lib/listings/taxonomy";
import { count } from "@/lib/listings/text";
import type { ListingCategory, MapArea } from "@/lib/listings/types";
import { areaNames, pinOf, type AreaNames } from "@/lib/listings/view";
import { SITE_URL } from "@/lib/site";
import { label, SampleNote, Sheet, tapLink, title } from "../kit";
import { CityMap } from "../map/CityMap";
import { CreditList } from "../Pic";
import { FilterFields } from "./FilterFields";
import { FilterForm, FilterSheet } from "./FilterForm";
import { CategoryLinks, Chip, Choices, cityTrail, Crumbs, Pager, SearchBox } from "./parts";
import { ResultRow } from "./ResultRow";

// The full list for one category in one city: every thing to do, place to eat,
// place to stay or event we list there, with filters that live in the address.

/** What the list holds, in words, once the filters are taken into account: "Museums and galleries in Monti, Rome". */
function heading(d: Destination, info: CategoryInfo, state: BrowseState, names: AreaNames): string {
  const kind = state.types.length === 1 ? info.types.find((t) => t.key === state.types[0])?.label : undefined;
  const area = state.areas.length === 1 ? names.get(state.areas[0]) : undefined;
  const what = kind ?? (filterCount(state) ? info.label : `All ${info.many}`);
  return `${what} in ${area ? `${area}, ` : ""}${d.name}`;
}

/** Only the plain list and single-filter lists are worth a search engine's time. The rest are for people. */
const indexable = (state: BrowseState) => filterCount(state) <= 1 && state.sort === "picks" && state.view === "list";

async function load(d: Destination, category: ListingCategory, params: SearchParams) {
  const { listings, map } = repo();
  const areas = await map.areas(d.slug);
  const state = readState(params, category, areas.map((a) => a.slug));
  return { listings, areas, state, names: areaNames(areas), info: CATEGORIES[category] };
}

export async function browseMetadata(d: Destination, category: ListingCategory, params: SearchParams): Promise<Metadata> {
  const { listings, state, names, info } = await load(d, category, params);
  const result = await listings.list(toQuery(d.slug, category, state, new Date(), 0));
  const name = heading(d, info, state, names);
  const title = state.page > 1 ? `${name}, page ${state.page}` : name;
  const description = `${count(result.total, info.one, info.many)} in ${d.name}, with our picks first. Filter by kind, neighborhood and price, or see them on the map.`;
  return {
    title,
    description,
    alternates: { canonical: withQuery(browsePath(d.slug, category), state) },
    openGraph: { title, description },
    ...(indexable(state) ? {} : { robots: { index: false, follow: Boolean(result.total) } }),
  };
}

/** Each filter that is on, as words, with the address that takes it off. */
function chips(state: BrowseState, info: CategoryInfo, areas: MapArea[], path: string): { text: string; href: string }[] {
  const off = (change: Partial<BrowseState>) => withQuery(path, { ...state, ...change, page: 1 });
  return [
    ...(state.open ? [{ text: "Open now", href: off({ open: false }) }] : []),
    ...(state.free ? [{ text: "Free", href: off({ free: false }) }] : []),
    ...(state.month ? [{ text: MONTH_LONG[state.month - 1], href: off({ month: 0 }) }] : []),
    ...state.types.map((t) => ({ text: info.types.find((x) => x.key === t)?.label ?? t, href: off({ types: state.types.filter((x) => x !== t) }) })),
    ...state.areas.map((a) => ({ text: areas.find((x) => x.slug === a)?.name ?? a, href: off({ areas: state.areas.filter((x) => x !== a) }) })),
    ...state.price.map((p) => ({ text: priceWords(info.key, p), href: off({ price: state.price.filter((x) => x !== p) }) })),
    ...state.goodFor.map((g) => ({ text: `Good for ${lowerFirst(GOOD_FOR_LABELS[g])}`, href: off({ goodFor: state.goodFor.filter((x) => x !== g) }) })),
  ];
}

export async function BrowsePage({ d, category, params }: { d: Destination; category: ListingCategory; params: SearchParams }) {
  const { listings, areas, state: asked, names, info } = await load(d, category, params);
  const geo = CITIES[d.slug];
  const now = new Date();
  const result = await listings.list(toQuery(d.slug, category, asked, now));
  const state = { ...asked, page: result.page };
  const counts = await listings.counts(d.slug);
  const path = browsePath(d.slug, category);
  const on = filterCount(state);
  const filters = stateQuery({ ...state, page: 1 });
  const clearHref = withQuery(path, { sort: state.sort, view: state.view });
  const active = chips(state, info, areas, path);
  const mapped = state.view === "map" ? (await listings.list({ ...toQuery(d.slug, category, state, now, 500), page: 1 })).items : [];
  const from = (result.page - 1) * result.perPage + 1;
  const fields = (id: string) => <FilterFields id={id} info={info} facets={result.facets} state={state} areas={areas} symbol={geo.money} />;

  const itemList = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: heading(d, info, state, names),
    numberOfItems: result.total,
    itemListElement: result.items.map((l, i) => ({ "@type": "ListItem", position: from + i, name: l.name, url: `${SITE_URL}${listingPath(l)}` })),
  };

  return (
    <>
      <Crumbs links={cityTrail(d, [{ name: info.label, href: guidePath(d, category) }])} here="All" path={path} />
      <header className="pt-6 pb-8 sm:pt-9 sm:pb-10">
        <p className={`${label} text-soft`}>
          {d.name} · {info.label}
        </p>
        <h1 className={`${title} mt-3`}>{heading(d, info, state, names)}</h1>
        <p className="mt-4 max-w-[40rem] text-[1.125rem] leading-normal text-pretty">
          {counts[category] === 1 ? `The one ${info.one}` : `All ${counts[category]} ${info.many}`} we list in {d.name}, with our picks first. Each one has its own page.{" "}
          <Link href={guidePath(d, category)} className={`${tapLink} font-semibold`}>
            Back to the short list
          </Link>
        </p>
        <SearchBox id="city-search" d={d} className="mt-5 max-w-[40rem]" />
      </header>
      <Sheet>
        <div className="py-6 sm:py-10 lg:grid lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-x-12">
          <aside id="filters" aria-label="Filters" className="scroll-mt-4 max-lg:mb-8 max-lg:hidden max-lg:target:block">
            <div className="mb-2 flex min-h-11 items-center justify-between gap-4">
              <h2 className="text-[1.25rem] leading-snug font-bold">Filters</h2>
              {on > 0 && (
                <Link href={clearHref} scroll={false} className={`${tapLink} text-base`}>
                  Clear all
                </Link>
              )}
            </div>
            <FilterForm path={path} query={filters}>
              {fields("side")}
            </FilterForm>
          </aside>
          <section aria-labelledby="results">
            <h2 id="results" className="sr-only">
              Results
            </h2>
            <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
              <FilterSheet path={path} query={filters} on={on} total={result.total} noun={["result", "results"]} clearHref={clearHref} countUrl={`/api/listings/count?city=${d.slug}&category=${category}`}>
                {fields("sheet")}
              </FilterSheet>
              <Choices
                name="Sort by"
                className="max-lg:order-last max-lg:w-full"
                options={[
                  { text: "Our picks", href: withQuery(path, { ...state, sort: "picks", page: 1 }), on: state.sort === "picks" },
                  { text: "Name", href: withQuery(path, { ...state, sort: "name", page: 1 }), on: state.sort === "name" },
                  { text: "Price", href: withQuery(path, { ...state, sort: "price", page: 1 }), on: state.sort === "price" },
                ]}
              />
              <Choices
                name="Show as"
                options={[
                  { text: "List", href: withQuery(path, { ...state, view: "list" }), on: state.view === "list" },
                  { text: "Map", href: withQuery(path, { ...state, view: "map" }), on: state.view === "map" },
                ]}
              />
            </div>
            <p role="status" className="mt-5 text-[1.0625rem] leading-snug">
              <strong>{count(result.total, info.one, info.many)}</strong>
              {on > 0 && ` of ${result.all}`}
              {result.pages > 1 && `, showing ${from} to ${from + result.items.length - 1}`}.
            </p>
            {active.length > 0 && (
              <ul aria-label="Filters that are on" className="mt-3 flex flex-wrap gap-2">
                {active.map((c) => (
                  <li key={c.text}>
                    <Chip href={c.href}>{c.text}</Chip>
                  </li>
                ))}
              </ul>
            )}
            {state.view === "map" && mapped.length > 0 && (
              <CityMap
                city={d.slug}
                pins={mapped.map((l) => pinOf(l, names))}
                alt={`Map of ${d.name} with ${count(mapped.length, "pin", "pins")}, one for each result in the list below`}
                caption={`Every result is a pin${result.pages > 1 ? ", not only this page of the list" : ""}. Red pins are our picks.`}
                load="now"
                size="tall"
                cluster
                className="mt-6"
              />
            )}
            {result.items.length > 0 ? (
              <ol className="mt-6 border-t-[1.5px] border-ink">
                {result.items.map((l) => (
                  <ResultRow key={l.id} l={l} names={names} symbol={geo.money} now={now} timeZone={geo.timeZone} />
                ))}
              </ol>
            ) : (
              <div className="mt-8 max-w-[34rem]">
                <p className="text-[1.25rem] leading-snug font-bold">Nothing matches all of those at once.</p>
                <p className="mt-2 text-[1.0625rem] leading-relaxed text-soft">Take a filter off above, or start again.</p>
                <Link href={clearHref} className={`${tapLink} text-[1.0625rem] font-semibold`}>
                  Clear all filters
                </Link>
              </div>
            )}
            <CreditList photos={result.items.map((l) => l.photo)} className="mt-3" />
            <Pager page={result.page} pages={result.pages} href={(page) => withQuery(path, { ...state, page })} />
          </section>
        </div>
        <section aria-labelledby="more" className="py-8 sm:py-10">
          <h2 id="more" className="text-[1.25rem] leading-snug font-bold">
            More in {d.name}
          </h2>
          <CategoryLinks d={d} counts={counts} skip={category} className="mt-1" />
        </section>
      </Sheet>
      <SampleNote className="mt-8 max-w-[44rem]">
        Sample listings. The places are real; the words are ours and have not been fact checked. Addresses and opening hours come from OpenStreetMap as volunteers mapped them, so check with the place before you go.
        {category === "events" && " Events are listed by the time of year they usually happen, never by a date we made up."}
      </SampleNote>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(itemList) }} />
    </>
  );
}
