import Link from "next/link";
import type { Destination } from "@/lib/types";
import { TRAVELER_TYPE_LABELS } from "@/lib/types";
import {
  GUIDE_TABS,
  arrivalNote,
  bestMonths,
  bookingNote,
  city,
  flightSpan,
  hoodPrice,
  itineraryLine,
  midBudget,
  placePrice,
  placesIn,
  practicalNotes,
  presentationSummary,
  seasonBlurbs,
  monthRows,
  type GuideTab,
  type PlaceSlug,
} from "@/concepts/shared/facts";
import { photos } from "@/concepts/shared/images";
import { Photo } from "@/concepts/shared/photo";
import { Invite } from "@/concepts/shared/invite";
import { conceptPaths } from "@/concepts/shared/paths";

const paths = conceptPaths(1);

export function SundayGuide({ place, tab }: { place: PlaceSlug; tab: GuideTab }) {
  const d = city(place);
  const hero = place === "london" ? photos.london : photos.rome;
  return (
    <article>
      <div className="bg-ink">
        <img src={hero.src} alt={hero.alt} width={1800} height={1100} className="mx-auto max-h-[70vh] w-full object-cover" />
      </div>
      <div className="mx-auto max-w-6xl px-4">
        <p className="mt-3 text-xs text-muted">{hero.caption} · Unsplash</p>
        <p className="mt-6 text-sm text-muted">
          <Link href={paths.home} className="underline">Guides</Link>
          {" / "}
          <Link href={place === "rome" ? paths.italy : paths.home} className="underline">{place === "rome" ? "Italy" : "Guides"}</Link>
          {" / "}
          {d.name}
        </p>
        <header className="mt-4 grid gap-8 border-b border-line pb-8 lg:grid-cols-[minmax(0,1fr)_16rem]">
          <div>
            <h1 className="text-5xl leading-[0.95] sm:text-6xl">{tab ? `${d.name}: ${labelFor(tab)}` : d.name}</h1>
            <p className="mt-4 max-w-2xl text-xl leading-relaxed">{presentationSummary(d)}</p>
          </div>
          <Glance d={d} />
        </header>
        <nav aria-label={`${d.name} sections`} className="flex flex-wrap gap-x-5 gap-y-3 border-b border-line py-4 text-sm">
          {GUIDE_TABS.map((item) => (
            <Link key={item.label} href={paths.place(place, item.key)} aria-current={item.key === tab ? "page" : undefined} className="pb-1">
              {item.chapter}. {item.label}
            </Link>
          ))}
        </nav>
        <div className="py-10">
          {tab === "" && <Overview d={d} place={place} />}
          {tab === "when-to-go" && <When d={d} />}
          {tab === "where-to-stay" && <Stay d={d} />}
          {tab === "things-to-do" && <Do place={place} />}
          <Invite href={paths.chat(place)} place={d.name} />
          <p className="mt-8 text-xs text-muted">Last checked {d.lastVerified}. Sample figures.</p>
        </div>
      </div>
    </article>
  );
}

function labelFor(tab: GuideTab) {
  return GUIDE_TABS.find((item) => item.key === tab)?.label ?? "Guide";
}

function Glance({ d }: { d: Destination }) {
  const budget = midBudget(d);
  const rows = [
    ["Best months", bestMonths(d)],
    ["Days", d.daysNeeded ?? "A long weekend"],
    ["Sample mid budget", budget?.label ?? "See the guide"],
    ["We would book", bookingNote(d)],
  ];
  return (
    <aside className="border border-line bg-card p-4">
      <p className="text-xs tracking-[0.16em] uppercase">At a glance</p>
      <dl className="mt-3 space-y-3 text-sm">
        {rows.map(([term, detail]) => (
          <div key={term}>
            <dt className="text-muted">{term}</dt>
            <dd className="mt-0.5">{detail}</dd>
          </div>
        ))}
      </dl>
    </aside>
  );
}

function Overview({ d, place }: { d: Destination; place: PlaceSlug }) {
  const plan = itineraryLine(d);
  const notes = practicalNotes(d);
  const top = placesIn(place).filter((item) => item.tier === "must-see").slice(0, 4);
  return (
    <div className="space-y-12">
      <section className="max-w-2xl space-y-4">
        <h2 className="text-3xl"><span className="mr-3 text-sea">01</span>Why go</h2>
        {d.whyGo.map((reason) => (
          <p key={reason} className="text-lg leading-relaxed">{reason}</p>
        ))}
      </section>
      <section className="max-w-2xl space-y-4">
        <h2 className="text-3xl"><span className="mr-3 text-sea">02</span>What we would book</h2>
        <p className="text-lg leading-relaxed">{bookingNote(d)} {arrivalNote(d)}</p>
        <p className="text-sm text-muted">{flightSpan(d)}</p>
        <ul className="space-y-3">
          {notes.map((note) => (
            <li key={note.key}>
              <h3 className="text-xl">{note.label}</h3>
              <p className="text-sm leading-relaxed">{note.note}</p>
            </li>
          ))}
        </ul>
      </section>
      {plan && (
        <section className="max-w-2xl">
          <h2 className="text-3xl"><span className="mr-3 text-sea">03</span>A way through</h2>
          <p className="mt-3 text-lg leading-relaxed">{plan}</p>
        </section>
      )}
      <section>
        <h2 className="text-3xl"><span className="mr-3 text-sea">04</span>Don't miss</h2>
        <ul className="mt-6 grid gap-6 sm:grid-cols-2">
          {top.map((item) => (
            <li key={item.id} className="border-t border-line pt-3">
              <h3 className="text-2xl">{item.name}</h3>
              <p className="mt-2 text-sm leading-relaxed">{item.description}</p>
              <p className="mt-2 text-xs tracking-wide text-muted uppercase">{item.timeNeeded}{item.bookAhead ? ` · Book ahead` : ""}</p>
            </li>
          ))}
        </ul>
        <Link href={paths.place(place, "things-to-do")} className="mt-4 inline-block text-sm text-sea underline">All things to do</Link>
      </section>
      {place === "rome" && <Photo shot={photos.romeStreet} ratio="aspect-[16/7]" />}
    </div>
  );
}

function When({ d }: { d: Destination }) {
  return (
    <div className="max-w-2xl space-y-8">
      <p className="text-lg leading-relaxed">The months below mix weather, crowds and prices. {`The stretch we like in this sample is ${bestMonths(d)}.`}</p>
      {seasonBlurbs(d).map((season) => (
        <section key={season.name}>
          <h2 className="text-3xl">{season.name}</h2>
          <p className="mt-2 leading-relaxed">{season.text}</p>
        </section>
      ))}
      <ul className="divide-y divide-line border-y border-line">
        {monthRows(d).map((month) => (
          <li key={month.name} className="py-3">
            <h3 className="text-xl">{month.name}</h3>
            <p className="text-sm leading-relaxed">
              High {month.highF}°F, low {month.lowF}°F. About {month.rainDays} rain days.
              {month.note ? ` ${month.note}` : ""}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Stay({ d }: { d: Destination }) {
  return (
    <div className="max-w-2xl space-y-8">
      {d.gettingAround && <p className="text-lg leading-relaxed">{d.gettingAround.summary}</p>}
      {d.gettingAround?.car && <p className="text-sm text-muted">{d.gettingAround.car}</p>}
      <ul className="space-y-6">
        {(d.neighborhoods ?? []).map((hood) => (
          <li key={hood.name} className="border-t border-line pt-4">
            <h2 className="text-3xl">{hood.name}</h2>
            <p className="mt-2 leading-relaxed">{hood.vibe} {hood.pros} {hood.cons}</p>
            <p className="mt-2 text-xs tracking-wide text-muted uppercase">
              {hoodPrice(hood)} · {hood.bestFor.map((type) => TRAVELER_TYPE_LABELS[type]).join(", ")}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Do({ place }: { place: PlaceSlug }) {
  const items = placesIn(place);
  const extra = place === "rome" ? photos.trevi : photos.londonStreet;
  return (
    <div className="space-y-8">
      <Photo shot={extra} ratio="aspect-[16/7]" />
      <ul className="grid gap-6 sm:grid-cols-2">
        {items.map((item) => (
          <li key={item.id} className="border-t border-line pt-4">
            <h2 className="text-2xl">{item.name}</h2>
            <p className="mt-2 text-sm leading-relaxed">{item.description} {item.why}</p>
            <p className="mt-2 text-xs tracking-wide text-muted uppercase">
              {placePrice(item)} · {item.timeNeeded}
              {item.bookAhead ? ` · Book: ${item.bookAhead}` : ""}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}
