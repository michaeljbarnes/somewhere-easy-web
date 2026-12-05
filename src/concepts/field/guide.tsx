import Link from "next/link";
import type { Destination } from "@/lib/types";
import { TRAVELER_TYPE_LABELS } from "@/lib/types";
import {
  GUIDE_TABS,
  arrivalNote,
  bestMonths,
  bookingNote,
  city,
  hoodPrice,
  midBudget,
  monthRows,
  placePrice,
  placesIn,
  presentationSummary,
  seasonBlurbs,
  type GuideTab,
  type PlaceSlug,
} from "@/concepts/shared/facts";
import { photoFor, photos } from "@/concepts/shared/images";
import { Photo } from "@/concepts/shared/photo";
import { Invite } from "@/concepts/shared/invite";
import { conceptPaths } from "@/concepts/shared/paths";
import { Stamp } from "@/concepts/field/shell";

const paths = conceptPaths(2);

export function FieldGuide({ place, tab }: { place: PlaceSlug; tab: GuideTab }) {
  const d = city(place);
  return (
    <article className="mx-auto max-w-5xl px-4 py-8">
      <Stamp>{place === "rome" ? "Italy · Rome" : "Britain · London"}</Stamp>
      <p className="mt-5 text-sm text-muted">
        <Link href={paths.home} className="underline">Notes</Link> / {d.name}
      </p>
      <h1 className="mt-2 max-w-3xl text-5xl leading-[1.02]">
        {tab ? `${d.name}, ${labelFor(tab).toLowerCase()}` : `${d.name} is a city you learn on foot.`}
      </h1>
      <p className="mt-4 max-w-2xl text-lg leading-relaxed">{presentationSummary(d)}</p>
      <div className="relative mt-6">
        <Photo shot={photoFor(place)} priority ratio="aspect-[16/9]" />
        <p className="absolute top-4 left-4">
          <Stamp>At a glance</Stamp>
        </p>
      </div>
      <dl className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Fact term="Days" detail={d.daysNeeded ?? "A few"} />
        <Fact term="Book" detail={bestMonths(d)} />
        <Fact term="Sample day" detail={midBudget(d)?.label ?? "See the note"} />
        <Fact term="Arrival" detail={arrivalNote(d) || "See the guide"} />
      </dl>
      <nav aria-label={`${d.name} notes`} className="mt-8 flex flex-wrap gap-2">
        {GUIDE_TABS.map((item) => (
          <Link
            key={item.label}
            href={paths.place(place, item.key)}
            aria-current={item.key === tab ? "page" : undefined}
            className={`rounded-full px-3 py-2 text-sm ${item.key === tab ? "bg-sea text-white" : "bg-sea-soft"}`}
          >
            {item.label}
          </Link>
        ))}
      </nav>
      <div className="mt-8">
        {tab === "" && <Overview d={d} place={place} />}
        {tab === "when-to-go" && <When d={d} />}
        {tab === "where-to-stay" && <Stay d={d} />}
        {tab === "things-to-do" && <Do d={d} place={place} />}
      </div>
      <Invite href={paths.chat(place)} place={d.name} />
    </article>
  );
}

function labelFor(tab: GuideTab) {
  return GUIDE_TABS.find((item) => item.key === tab)?.label ?? "";
}

function Fact({ term, detail }: { term: string; detail: string }) {
  return (
    <div className="bg-sun-soft p-3">
      <dt className="text-xs tracking-[0.14em] uppercase">{term}</dt>
      <dd className="mt-1 text-sm leading-snug">{detail}</dd>
    </div>
  );
}

function Overview({ d, place }: { d: Destination; place: PlaceSlug }) {
  const gems = placesIn(place).filter((item) => item.tier !== "must-see").slice(0, 3);
  return (
    <div className="space-y-10">
      <section className="max-w-2xl space-y-3">
        <h2 className="text-3xl">What we'd tell a friend</h2>
        {d.whyGo.map((reason) => (
          <p key={reason} className="leading-relaxed">{reason}</p>
        ))}
        <p className="leading-relaxed">{bookingNoteSafe(d)}</p>
      </section>
      {d.notForNote && (
        <p className="max-w-2xl border-l-4 border-sea pl-4 text-sm leading-relaxed">{d.notForNote}</p>
      )}
      <section>
        <h2 className="text-3xl">Worth the detour</h2>
        <ul className="mt-4 grid gap-4 sm:grid-cols-3">
          {gems.map((item) => (
            <li key={item.id} className="border border-line p-4">
              <h3 className="text-xl">{item.name}</h3>
              <p className="mt-2 text-sm leading-relaxed">{item.why}</p>
            </li>
          ))}
        </ul>
      </section>
      <Photo shot={place === "rome" ? photos.pasta : photos.londonStreet} ratio="aspect-[16/8]" />
    </div>
  );
}

function bookingNoteSafe(d: Destination) {
  return `${d.gettingAround?.summary ?? ""} ${d.food?.tips ?? ""}`.trim();
}

function When({ d }: { d: Destination }) {
  return (
    <div className="max-w-2xl space-y-6">
      {seasonBlurbs(d).map((season) => (
        <section key={season.name} className="border-t border-line pt-4">
          <h2 className="text-3xl">{season.name}</h2>
          <p className="mt-2 leading-relaxed">{season.text}</p>
        </section>
      ))}
      <ul className="grid gap-2 sm:grid-cols-2">
        {monthRows(d).filter((month) => month.rating >= 4).map((month) => (
          <li key={month.name} className="bg-sea-soft p-3 text-sm">
            <strong className="font-semibold">{month.name}.</strong> {month.highF}°F high.
            {month.note ? ` ${month.note}` : ""}
          </li>
        ))}
      </ul>
    </div>
  );
}

function Stay({ d }: { d: Destination }) {
  return (
    <ul className="space-y-5">
      {(d.neighborhoods ?? []).map((hood) => (
        <li key={hood.name} className="grid gap-2 border-t border-line pt-4 sm:grid-cols-[minmax(0,1fr)_8rem]">
          <div>
            <h2 className="text-3xl">{hood.name}</h2>
            <p className="mt-2 leading-relaxed">{hood.vibe} {hood.pros}</p>
            <p className="text-sm text-muted">{hood.cons}</p>
          </div>
          <p className="text-sm">{hoodPrice(hood)}. {hood.bestFor.slice(0, 2).map((type) => TRAVELER_TYPE_LABELS[type]).join(", ")}</p>
        </li>
      ))}
    </ul>
  );
}

function Do({ d, place }: { d: Destination; place: PlaceSlug }) {
  return (
    <div className="space-y-4">
      <p className="max-w-2xl leading-relaxed">{d.food?.dishes.map((dish) => dish.name).join(", ")}. {d.food?.tips}</p>
      <ul className="grid gap-4 sm:grid-cols-2">
        {placesIn(place).map((item) => (
          <li key={item.id} className="bg-card border border-line p-4">
            <h2 className="text-2xl">{item.name}</h2>
            <p className="mt-2 text-sm leading-relaxed">{item.description}</p>
            <p className="mt-2 text-xs tracking-wide uppercase text-muted">{placePrice(item)} · {item.timeNeeded}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
