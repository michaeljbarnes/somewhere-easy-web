import Link from "next/link";
import type { Destination } from "@/lib/types";
import {
  GUIDE_TABS,
  bestMonths,
  bookingNote,
  city,
  midBudget,
  placePrice,
  placesIn,
  presentationSummary,
  seasonBlurbs,
  type GuideTab,
  type PlaceSlug,
} from "@/concepts/shared/facts";
import { photoFor, photos, type Shot } from "@/concepts/shared/images";
import { Invite } from "@/concepts/shared/invite";
import { conceptPaths } from "@/concepts/shared/paths";

const paths = conceptPaths(3);

export function PostcardGuide({ place, tab }: { place: PlaceSlug; tab: GuideTab }) {
  const d = city(place);
  const hero = photoFor(place);
  return (
    <article>
      <section className="relative min-h-[72vh] bg-ink text-white">
        <img src={hero.src} alt={hero.alt} width={1800} height={1200} className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-black/15" />
        <div className="relative flex min-h-[72vh] flex-col justify-end px-4 py-8 sm:px-10">
          <p className="text-xs tracking-[0.26em] uppercase">{tab ? labelFor(tab) : "Guide"}</p>
          <h1 className="mt-2 max-w-3xl text-5xl text-white sm:text-7xl">{d.name}</h1>
          <p className="mt-3 max-w-xl text-lg text-white">{presentationSummary(d)}</p>
        </div>
      </section>
      <div className="mx-auto max-w-5xl px-4">
        <nav aria-label={`${d.name} guide`} className="flex flex-wrap gap-x-5 gap-y-2 border-b border-line py-4 text-xs tracking-[0.16em] uppercase">
          {GUIDE_TABS.map((item) => (
            <Link key={item.label} href={paths.place(place, item.key)} aria-current={item.key === tab ? "page" : undefined} className="underline-offset-4 hover:underline">
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="py-8">
          {tab === "" && <Overview d={d} place={place} />}
          {tab === "when-to-go" && <When d={d} />}
          {tab === "where-to-stay" && <Stay d={d} />}
          {tab === "things-to-do" && <Do place={place} />}
          <Invite href={paths.chat(place)} place={d.name} />
          <p className="mt-6 text-xs text-muted">{hero.caption} · Unsplash · Last checked {d.lastVerified}</p>
        </div>
      </div>
    </article>
  );
}

function labelFor(tab: GuideTab) {
  return GUIDE_TABS.find((item) => item.key === tab)?.label ?? "Guide";
}

function Overview({ d, place }: { d: Destination; place: PlaceSlug }) {
  const gallery = place === "rome" ? [photos.pantheon, photos.trevi, photos.romeStreet] : [photos.londonBridge, photos.londonStreet, photos.london];
  return (
    <div className="space-y-10">
      <p className="max-w-2xl text-lg leading-relaxed">
        We would book {bestMonths(d)}. A sample mid day is {midBudget(d)?.label ?? "in the guide"}. {bookingNote(d)}
      </p>
      <ul className="grid gap-4 sm:grid-cols-3">
        {gallery.map((shot) => (
          <li key={shot.src}><Frame shot={shot} /></li>
        ))}
      </ul>
      <section className="max-w-2xl space-y-3">
        <h2 className="text-4xl">From the street</h2>
        {d.whyGo.map((reason) => (
          <p key={reason} className="leading-relaxed">{reason}</p>
        ))}
        {d.gettingAround && <p className="leading-relaxed">{d.gettingAround.summary}</p>}
      </section>
    </div>
  );
}

function Frame({ shot }: { shot: Shot }) {
  return (
    <figure>
      <img src={shot.src} alt={shot.alt} width={900} height={1100} className="aspect-[3/4] w-full object-cover" />
      <figcaption className="mt-2 text-xs tracking-wide text-muted">{shot.caption} · Unsplash</figcaption>
    </figure>
  );
}

function When({ d }: { d: Destination }) {
  const shot = d.slug === "london" ? photos.london : photos.tuscany;
  return (
    <div className="space-y-8">
      <Frame shot={shot} />
      {seasonBlurbs(d).map((season) => (
        <section key={season.name} className="max-w-2xl">
          <h2 className="text-4xl">{season.name}</h2>
          <p className="mt-2 leading-relaxed">{season.text}</p>
        </section>
      ))}
    </div>
  );
}

function Stay({ d }: { d: Destination }) {
  return (
    <ul className="max-w-2xl space-y-8">
      {(d.neighborhoods ?? []).map((hood) => (
        <li key={hood.name}>
          <h2 className="text-4xl">{hood.name}</h2>
          <p className="mt-2 leading-relaxed">{hood.vibe} {hood.pros} {hood.cons}</p>
        </li>
      ))}
    </ul>
  );
}

function Do({ place }: { place: PlaceSlug }) {
  return (
    <ul className="grid gap-8 sm:grid-cols-2">
      {placesIn(place).map((item) => (
        <li key={item.id}>
          <h2 className="text-3xl">{item.name}</h2>
          <p className="mt-2 text-sm leading-relaxed">{item.description} {item.why}</p>
          <p className="mt-2 text-xs tracking-[0.14em] text-muted uppercase">{placePrice(item)} · {item.timeNeeded}</p>
        </li>
      ))}
    </ul>
  );
}
