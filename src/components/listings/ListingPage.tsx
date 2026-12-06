import type { Metadata } from "next";
import Link from "next/link";
import type { Destination } from "@/lib/types";
import { CITIES } from "@/content/geo/cities";
import { guidePath } from "@/lib/content";
import { checkedOn, lowerFirst, type Fact } from "@/lib/editorial";
import { distanceText, walkMinutes } from "@/lib/listings/geo";
import { dateRows, weekRows } from "@/lib/listings/hours";
import { listingJsonLd } from "@/lib/listings/jsonld";
import { browsePath, listingPath } from "@/lib/listings/paths";
import { withQuery } from "@/lib/listings/query";
import { repo } from "@/lib/listings/repository";
import { CATEGORIES, GOOD_FOR_LABELS } from "@/lib/listings/taxonomy";
import type { Attribution, Listing, ListingCategory, MapRoute } from "@/lib/listings/types";
import { areaNames, kindLine, lineOf, pickLine, pinOf, priceLine } from "@/lib/listings/view";
import { ChatInvite } from "../Chat";
import { Bullets, Facts, label, NoPhoto, Part, Print, prose, Rows, SampleNote, Sheet, small, tapLink, title } from "../kit";
import { CityMap } from "../map/CityMap";
import type { MapPin } from "../map/types";
import { OpenNow } from "./OpenNow";
import { cityTrail, Crumbs } from "./parts";
import { ResultRow } from "./ResultRow";

// One listing's own page: what it is, our take, what to know before you go,
// hours and price, where it is and what is close by.

export function listingMetadata(l: Listing, d: Destination): Metadata {
  const title = `${l.name}, ${d.name}`;
  return {
    title,
    description: l.short,
    alternates: { canonical: listingPath(l) },
    openGraph: { title, description: l.short },
  };
}

const SOURCE_NAMES: Record<Attribution["source"], string> = {
  editorial: "Somewhere Easy (sample text)",
  guide: "Our city guide",
  osm: "OpenStreetMap contributors (ODbL)",
  wikidata: "Wikidata (CC0)",
  commons: "Wikimedia Commons",
};

/** Two ways into the chat. The name leads, so the question reads right whatever the name is. */
const STARTERS: Record<ListingCategory, (name: string, city: string) => string[]> = {
  "things-to-do": (name, city) => [`${name}: how do we fit it into a day in ${city}?`, `${name}: what's worth doing close by?`],
  food: (name) => [`${name}: do we need to book, and when is best to go?`, `${name}: what else is good close by?`],
  "where-to-stay": (name, city) => [`${name}: is it a good base for a first visit to ${city}?`, `${name}: what else is like it in ${city}?`],
  events: (name, city) => [`${name}: how do we plan a trip to ${city} around it?`, `${name}: where should we stay for it?`],
};

function hoursFacts(l: Listing): Fact[] {
  const h = l.hours;
  if (!h) return [];
  if (h.kind === "always") return [{ label: "Hours", value: "Open at all hours. It is a public space with no gate." }];
  if (h.kind === "text") return [{ label: "Hours", value: `As mapped on OpenStreetMap: ${h.raw}` }];
  const rows = weekRows(h);
  const dated = dateRows(h).map((r) => ({ label: r.days, value: r.hours }));
  if (rows.length === 1) return [{ label: "Hours", value: `${rows[0].days}, ${lowerFirst(rows[0].hours)}` }, ...dated];
  return [...rows.map((r) => ({ label: r.days, value: r.hours })), ...dated];
}

export async function ListingPage({ l, d }: { l: Listing; d: Destination }) {
  const { listings, map } = repo();
  const geo = CITIES[d.slug];
  const info = CATEGORIES[l.category];
  const areas = await map.areas(d.slug);
  const names = areaNames(areas);
  const area = areas.find((a) => a.slug === l.area);
  const nearby = l.positionApprox ? [] : await listings.near(d.slug, l.position, { exclude: l.id, limit: 5 });
  const station = l.positionApprox ? undefined : await map.nearestPoint(d.slug, l.position, ["metro", "station"]);
  const route: MapRoute | undefined = (await map.routes(d.slug)).find((r) => r.kind === "walk" && r.stops.includes(l.id));
  const stops = route ? await listings.byIds(route.stops) : [];
  const official = l.links.find((x) => x.kind === "official");
  const wikipedia = l.links.find((x) => x.kind === "wikipedia");
  const pick = pickLine(l);
  const path = listingPath(l);
  const areaHref = withQuery(browsePath(d.slug, l.category), { areas: [l.area] });

  const facts: Fact[] = [
    ...(l.when ? [{ label: "When", value: l.when.rule.replace(/\.$/, "") }] : []),
    ...(l.venue ? [{ label: "Where", value: l.venue }] : []),
    { label: "Price", value: priceLine(l, geo.money) },
    ...hoursFacts(l),
    ...(l.timeNeeded ? [{ label: "Time to allow", value: l.timeNeeded }] : []),
    ...(l.bookAhead ? [{ label: "Booking", value: l.bookAhead }] : []),
    ...(l.goodFor.length ? [{ label: "Good for", value: l.goodFor.map((g) => GOOD_FOR_LABELS[g]).join(", ") }] : []),
    ...(l.wheelchair ? [{ label: "Step-free access", value: { yes: "Mapped as step-free", limited: "Mapped as partly step-free", no: "Mapped as not step-free" }[l.wheelchair] }] : []),
  ];

  const pins: MapPin[] = [pinOf(l, names), ...nearby.map((x, i): MapPin => ({ ...pinOf(x.listing, names, i + 1), tone: "ink" }))];
  const self = { ...pins[0], tone: "stamp" as const, href: undefined, text: l.address ?? l.short };

  return (
    <>
      <Crumbs
        links={cityTrail(d, [
          { name: info.label, href: guidePath(d, l.category) },
          { name: "All", href: browsePath(d.slug, l.category) },
        ])}
        here={l.name}
        path={path}
      />
      <header className="grid gap-x-12 gap-y-9 pt-6 pb-10 sm:pt-9 sm:pb-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)] lg:items-start">
        <div>
          <p className={`${label} text-soft`}>{kindLine(l, names)}</p>
          <h1 className={`${title} mt-3`}>{l.name}</h1>
          {l.localName && l.localName !== l.name && (
            <p lang={geo.lang} className="mt-2 text-[1.125rem] leading-snug text-soft">
              {l.localName}
            </p>
          )}
          <p className="mt-4 max-w-[38rem] text-[1.25rem] leading-[1.45] text-pretty sm:text-[1.375rem]">{l.short}</p>
          {pick && (
            <p className="mt-4 text-[1.0625rem] leading-snug">
              <strong>{pick}.</strong> {l.pick === "must" ? `One of the ${info.many} we'd put first in ${d.name}.` : "Not essential, but we'd make room for it."}
            </p>
          )}
        </div>
        {l.photo ? <Print photo={l.photo} lead sizes="(min-width: 1024px) 26rem, 100vw" max={1280} /> : <NoPhoto shape="aspect-[3/2]" className="max-lg:hidden" />}
      </header>
      <Sheet>
        <Part id="take" title="Our take">
          <p className={`${prose} max-w-[42rem]`}>{l.long}</p>
        </Part>
        <Part id="know" title="Good to know">
          <Bullets items={l.goodToKnow} />
        </Part>
        <Part id="facts" title={l.category === "events" ? "When and how much" : "Hours and price"}>
          {l.hours && l.hours.kind !== "text" && (
            <div className="mb-4 min-h-6">
              <OpenNow hours={l.hours} timeZone={geo.timeZone} city={d.name} />
            </div>
          )}
          <Facts facts={facts} className="max-w-[42rem]" />
          <p className="mt-4 max-w-[42rem] text-base leading-relaxed text-soft">
            {l.category === "events"
              ? "This happens every year, but the exact days move. We don't list a date we can't stand behind, so check the organizer before you plan around it."
              : l.hours && l.hours.kind !== "always"
                ? "The hours are from OpenStreetMap, as volunteers mapped them. We have not checked them. Holidays and seasons change things, so look at the official site before you go."
                : "We don't have hours we trust for this one yet. Look at the official site before you go."}
          </p>
          {(official || wikipedia) && (
            <ul className="mt-2">
              {official && (
                <li>
                  <a href={official.url} rel="noreferrer" className={`${tapLink} text-[1.0625rem] font-semibold`}>
                    Official site
                  </a>
                </li>
              )}
              {wikipedia && (
                <li>
                  <a href={wikipedia.url} rel="noreferrer" className={`${tapLink} text-[1.0625rem] font-semibold`}>
                    Read more on Wikipedia
                  </a>
                </li>
              )}
            </ul>
          )}
        </Part>
        <Part id="where" title="Where it is">
          <div className={`${prose} max-w-[42rem] space-y-2`}>
            {l.address && <p>{l.address}</p>}
            <p>
              {l.positionApprox ? (l.category === "events" ? "It happens around " : "It starts around ") : "In "}
              {l.positionApprox && l.venue ? `${l.venue}, in ` : ""}
              {area?.shape ? (
                <Link href={areaHref} className={`${tapLink} min-w-11 justify-center`}>
                  {area.name}
                </Link>
              ) : (
                `the wider ${d.name} area`
              )}
              .{area?.shape && area.covers ? <span className="text-soft"> For us, that takes in {area.covers.replace(/^The /, "the ")}.</span> : null}
            </p>
            {station && station.meters <= 1500 && (
              <p>
                The nearest {station.point.kind === "metro" ? geo.metro : "train station"} is {station.point.name}, about {distanceText(station.meters)} away: roughly a{" "}
                {walkMinutes(station.meters)}-minute walk.
              </p>
            )}
            {route && (
              <>
                <p>
                  It is stop {route.stops.indexOf(l.id) + 1} of {route.stops.length} on our walk, {route.name}:
                </p>
                <ol className="flex flex-wrap gap-x-6">
                  {stops.map((s, i) => (
                    <li key={s.id} className="flex min-h-11 items-baseline gap-2">
                      <span className={`${label} text-soft`}>{i + 1}</span>
                      {s.id === l.id ? (
                        <strong className="inline-flex min-h-11 items-center">{s.name}</strong>
                      ) : (
                        <Link href={listingPath(s)} className={`${tapLink} min-w-11`}>
                          {s.name}
                        </Link>
                      )}
                    </li>
                  ))}
                </ol>
              </>
            )}
          </div>
          <CityMap
            city={d.slug}
            pins={[self, ...pins.slice(1)]}
            routes={route ? [lineOf(route)] : []}
            alt={`Map of ${d.name} showing where ${l.name} is${nearby.length ? `, with ${nearby.length} numbered places close by` : ""}`}
            caption={`${l.positionApprox ? "The red pin is a rough spot, not a front door." : `The red pin is ${l.name}.`}${nearby.length ? " The numbers match the list below." : ""}${route ? " The dashed line is the walk, in order; it is not the streets to take." : ""}`}
            load="seen"
            className="mt-6 max-w-[34rem]"
          />
        </Part>
        {nearby.length > 0 && (
          <Part id="nearby" title="Close by" intro="Distances are in a straight line, so the walk is a little longer.">
            <Rows ordered className="max-w-[46rem]">
              {nearby.map((x, i) => (
                <ResultRow key={x.listing.id} l={x.listing} names={names} symbol={geo.money} timeZone={geo.timeZone} n={i + 1} meters={distanceText(x.meters)} withCategory />
              ))}
            </Rows>
            <p className="mt-4">
              <Link href={areaHref} className={`${tapLink} text-[1.0625rem] font-semibold`}>
                See all {info.many} in {area?.shape ? area.name : d.name}
              </Link>
            </p>
          </Part>
        )}
      </Sheet>
      <ChatInvite
        slug={d.slug}
        name={d.name}
        className="mt-12"
        invite={{
          title: "Want us to plan this?",
          line: `Chat with us about it and the rest of your time in ${d.name}. Tell us who's going and when, and we'll fit it into the trip.`,
          placeholder: `Ask about ${l.name}`,
          starters: STARTERS[l.category](l.name, d.name),
        }}
      />
      <SampleNote className="mt-8 max-w-[44rem]">Sample listing, not fact checked. Facts were gathered {checkedOn(l.retrievedAt ?? d.lastVerified)} from open data. Where each one is from:</SampleNote>
      <ul className={`${small} max-w-[44rem]`}>
        {l.sources.map((s) => {
          const text = `${SOURCE_NAMES[s.source]}: ${s.fields.join(", ")}`;
          return (
            <li key={s.source}>
              {s.url ? (
                <a href={s.url} rel="noreferrer" className={tapLink}>
                  {text}
                </a>
              ) : (
                <span className="flex min-h-11 items-center">{text}</span>
              )}
            </li>
          );
        })}
      </ul>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(listingJsonLd(l, d, geo.money)) }} />
    </>
  );
}
