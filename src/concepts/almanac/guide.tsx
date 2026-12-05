import Link from "next/link";
import type { Destination } from "@/lib/types";
import { TRAVELER_TYPE_LABELS } from "@/lib/types";
import { ancestry } from "@/lib/content";
import {
  GUIDE_TABS,
  bestMonths,
  city,
  easeParts,
  flightSpan,
  hoodPrice,
  itineraryLine,
  midBudget,
  monthRows,
  placePrice,
  placesIn,
  presentationSummary,
  seasonBlurbs,
  type GuideTab,
  type PlaceSlug,
} from "@/concepts/shared/facts";
import { conceptPaths } from "@/concepts/shared/paths";
import { Ask, MarginFacts, Spread } from "@/concepts/almanac/shell";

const paths = conceptPaths(2);

export function AlmanacGuide({ place, tab }: { place: PlaceSlug; tab: GuideTab }) {
  const d = city(place);
  const chapter = GUIDE_TABS.find((item) => item.key === tab) ?? GUIDE_TABS[0];
  const crumbs = ancestry(d);

  return (
    <article className="space-y-8">
      <p className="font-sans text-xs tracking-[0.14em] text-muted uppercase">
        {crumbs.map((crumb) => crumb.name).join(" · ")} · {chapter.chapter} {chapter.label}
      </p>
      <nav aria-label={`${d.name} chapters`} className="flex flex-wrap gap-x-4 gap-y-2 border-y border-line py-3 font-sans text-sm">
        {GUIDE_TABS.map((item) => {
          const active = item.key === tab;
          return (
            <Link
              key={item.label}
              href={paths.place(place, item.key)}
              aria-current={active ? "page" : undefined}
              className={active ? "text-sea underline" : "underline-offset-4 hover:underline"}
            >
              {item.chapter}. {item.label}
            </Link>
          );
        })}
      </nav>

      {tab === "" && <Overview d={d} place={place} />}
      {tab === "when-to-go" && <When d={d} place={place} />}
      {tab === "where-to-stay" && <Stay d={d} place={place} />}
      {tab === "things-to-do" && <Do d={d} place={place} />}

      <footer className="max-w-xl space-y-3 border-t border-line pt-6">
        <h2 className="text-2xl">Write to the planner</h2>
        <p className="leading-relaxed">
          The letter opens with this chapter in view. The first exchange is free. Saving the thread asks for a free account.
        </p>
        <Link href={paths.chat(place, { chapter: chapter.label })} className="font-sans text-sm text-sea underline">
          Chat about {d.name}
        </Link>
        <p className="font-sans text-xs text-muted">Last checked {d.lastVerified}.</p>
      </footer>
    </article>
  );
}

function Overview({ d, place }: { d: Destination; place: PlaceSlug }) {
  const budget = midBudget(d);
  const parts = easeParts(d);
  const plan = itineraryLine(d);
  const planning = parts.find((part) => part.key === "planning");
  const facts = [
    { k: "We line up", v: planning?.note ?? "The bookings are in the chapter" },
    { k: "Days", v: d.daysNeeded ?? "See the chapter" },
    { k: "Best months", v: bestMonths(d) },
    { k: "Sample mid budget", v: budget?.label ?? "Not listed" },
    { k: "Advisory", v: d.advisory ? `US Level ${d.advisory.level}` : "Check before you fly" },
  ];

  return (
    <div className="space-y-10">
      <Spread note={<MarginFacts items={facts} />}>
        <h1 className="text-5xl sm:text-6xl">{d.name}</h1>
        <Ask place={place} passage={presentationSummary(d)}>
          <p className="drop mt-4 text-lg leading-relaxed">{presentationSummary(d)}</p>
        </Ask>
      </Spread>

      <section className="space-y-4">
        <h2 className="text-3xl">Why go</h2>
        {d.whyGo.map((reason) => (
          <Spread key={reason}>
            <Ask place={place} passage={reason}>
              <p className="max-w-xl text-lg leading-relaxed">{reason}</p>
            </Ask>
          </Spread>
        ))}
      </section>

      {parts.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-3xl">What we line up</h2>
          <Spread
            note={
              <p>
                Practical notes for the plan. {flightSpan(d)}
              </p>
            }
          >
            <Ask
              place={place}
              passage={`What we line up for ${d.name}. ${parts.map((p) => `${p.label}: ${p.note}`).join(" ")}`}
            >
              <p className="max-w-xl leading-relaxed">
                These are the pieces we can take off your list: the arrival, the tickets, the way around. They are not a score of {d.name}.
              </p>
            </Ask>
          </Spread>
          <ul>
            {parts.map((part) => (
              <li key={part.key} className="border-t border-line py-3">
                <Spread note={<p>{part.label}</p>}>
                  <Ask place={place} passage={`${part.label} in ${d.name}: ${part.note}`}>
                    <h3 className="text-xl">{part.label}</h3>
                    <p className="mt-1 max-w-xl leading-relaxed">{part.note}</p>
                  </Ask>
                </Spread>
              </li>
            ))}
          </ul>
        </section>
      )}

      {d.notForNote && (
        <Spread note={<p>Worth knowing before you book.</p>}>
          <Ask place={place} passage={d.notForNote}>
            <p className="max-w-xl leading-relaxed">{d.notForNote}</p>
          </Ask>
        </Spread>
      )}

      {plan && (
        <section className="space-y-2">
          <h2 className="text-3xl">A way through</h2>
          <Ask place={place} passage={plan}>
            <p className="max-w-xl leading-relaxed">{plan}</p>
          </Ask>
        </section>
      )}

      {d.gettingThere?.entryRules && (
        <p className="max-w-xl text-sm leading-relaxed text-muted">
          {d.gettingThere.entryRules.summary}{" "}
          <a className="text-sea underline" href={d.gettingThere.entryRules.url} target="_blank" rel="noreferrer">
            Official page
          </a>
          , as of {d.gettingThere.entryRules.asOf}.
        </p>
      )}
    </div>
  );
}

function When({ d, place }: { d: Destination; place: PlaceSlug }) {
  const seasons = seasonBlurbs(d);
  const months = monthRows(d);
  return (
    <div className="space-y-8">
      <Spread note={<p>Best in this sample: {bestMonths(d)}.</p>}>
        <h1 className="text-5xl">{d.name}, when to go</h1>
        <Ask
          place={place}
          passage={`When to go to ${d.name}. The best months in the sample are ${bestMonths(d)}.`}
        >
          <p className="drop mt-4 max-w-xl text-lg leading-relaxed">
            Months are rated on weather, crowds and prices together. A high rating is the month we would book, not a claim that the city is simple.
          </p>
        </Ask>
      </Spread>
      {seasons.map((season) => (
        <Spread key={season.name} note={<p>{season.best}. About {season.highF}°F and {season.rain} rain days.</p>}>
          <Ask place={place} passage={season.text}>
            <h2 className="text-3xl">{season.name}</h2>
            <p className="mt-2 max-w-xl leading-relaxed">{season.text}</p>
          </Ask>
        </Spread>
      ))}
      <section className="space-y-2">
        <h2 className="text-3xl">Month by month</h2>
        <ul className="max-w-xl divide-y divide-line border-y border-line">
          {months.map((month) => (
            <li key={month.name} className="py-3">
              <h3 className="text-xl">{month.name}</h3>
              <p className="text-sm leading-relaxed">
                Rating {month.rating} of 5. High {month.highF}°F, low {month.lowF}°F. About {month.rainDays} rain days.
                Crowds {month.crowds} of 5, prices {month.prices} of 5.
                {month.note ? ` ${month.note}` : ""}
              </p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function Stay({ d, place }: { d: Destination; place: PlaceSlug }) {
  return (
    <div className="space-y-8">
      <Spread note={<p>{d.gettingAround ? `Walkability ${d.gettingAround.walkability} of 5.` : "Walk first."}</p>}>
        <h1 className="text-5xl">{d.name}, where to stay</h1>
        {d.gettingAround && (
          <Ask place={place} passage={d.gettingAround.summary}>
            <p className="drop mt-4 max-w-xl text-lg leading-relaxed">{d.gettingAround.summary}</p>
          </Ask>
        )}
      </Spread>
      {d.gettingAround?.car && (
        <Ask place={place} passage={d.gettingAround.car}>
          <p className="max-w-xl leading-relaxed">{d.gettingAround.car}</p>
        </Ask>
      )}
      {d.gettingAround?.passes && (
        <p className="max-w-xl text-sm text-muted">{d.gettingAround.passes}</p>
      )}
      <ul>
        {(d.neighborhoods ?? []).map((hood) => (
          <li key={hood.name} className="border-t border-line py-4">
            <Spread
              note={
                <p>
                  {hoodPrice(hood)} prices. Suits {hood.bestFor.map((t) => TRAVELER_TYPE_LABELS[t].toLowerCase()).join(", ")}.
                </p>
              }
            >
              <Ask place={place} passage={`${hood.name}: ${hood.vibe} ${hood.pros} ${hood.cons}`}>
                <h2 className="text-3xl">{hood.name}</h2>
                <p className="mt-2 max-w-xl leading-relaxed">{hood.vibe} {hood.pros} {hood.cons}</p>
              </Ask>
            </Spread>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Do({ d, place }: { d: Destination; place: PlaceSlug }) {
  const items = placesIn(place);
  return (
    <div className="space-y-8">
      <Spread note={<p>Sample price levels, not live tickets.</p>}>
        <h1 className="text-5xl">{d.name}, things to do</h1>
        <Ask place={place} passage={`Things to do in ${d.name}. Book the sights that ask you to.`}>
          <p className="drop mt-4 max-w-xl text-lg leading-relaxed">
            Start with what needs a timed ticket. The rest of the city can stay loose.
          </p>
        </Ask>
      </Spread>
      <ul>
        {items.map((item) => (
          <li key={item.id} className="border-t border-line py-4">
            <Spread
              note={
                <p>
                  {placePrice(item)}. {item.timeNeeded}.
                  {item.bookAhead ? ` Book ahead: ${item.bookAhead}.` : ""}
                </p>
              }
            >
              <Ask place={place} passage={`${item.name}. ${item.description} ${item.why}`}>
                <h2 className="text-3xl">{item.name}</h2>
                <p className="mt-2 max-w-xl leading-relaxed">
                  {item.description} {item.why}
                </p>
              </Ask>
            </Spread>
          </li>
        ))}
      </ul>
      {d.food && (
        <section className="max-w-xl space-y-2">
          <h2 className="text-3xl">At the table</h2>
          <Ask place={place} passage={`${d.food.dishes.map((dish) => `${dish.name}: ${dish.note}`).join(" ")} ${d.food.tips}`}>
            <p className="leading-relaxed">
              {d.food.dishes.map((dish) => `${dish.name} (${dish.note})`).join(". ")}. {d.food.tips}
            </p>
          </Ask>
        </section>
      )}
    </div>
  );
}
