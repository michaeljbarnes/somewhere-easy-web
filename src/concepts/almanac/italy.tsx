import Link from "next/link";
import { isPlaceSlug, italy, italyPlaces, presentationSummary, travelerList } from "@/concepts/shared/facts";
import { conceptPaths } from "@/concepts/shared/paths";
import { Ask, MarginFacts, Spread } from "@/concepts/almanac/shell";

const paths = conceptPaths(2);

export function AlmanacItaly() {
  const hub = italy();
  const places = italyPlaces();

  return (
    <article className="space-y-10">
      <p className="font-sans text-xs tracking-[0.16em] text-muted uppercase">Chapter · Country</p>
      <Spread
        note={
          <MarginFacts
            items={[
              { k: "In", v: "Europe" },
              { k: "Advisory", v: hub.advisory ? `US Level ${hub.advisory.level}` : "See the official page" },
              { k: "Places", v: String(places.length) },
            ]}
          />
        }
      >
        <h1 className="text-5xl">{hub.name}</h1>
        <Ask place="rome" passage={presentationSummary(hub)}>
          <p className="drop mt-4 text-lg leading-relaxed">{presentationSummary(hub)}</p>
        </Ask>
      </Spread>

      {hub.advisory && (
        <p className="max-w-xl text-sm">
          US travel advisory, Level {hub.advisory.level}: {hub.advisory.summary}{" "}
          <a href={hub.advisory.url} className="text-sea underline" target="_blank" rel="noreferrer">
            State Department page
          </a>
          , checked {hub.advisory.asOf}.
        </p>
      )}

      <section className="max-w-xl space-y-3">
        <h2 className="text-3xl">Why go</h2>
        {hub.whyGo.map((reason) => (
          <Ask key={reason} place="rome" passage={reason}>
            <p className="leading-relaxed">{reason}</p>
          </Ask>
        ))}
      </section>

      <section>
        <h2 className="mb-2 text-3xl">Cities and coasts</h2>
        <ol>
          {places.map((d, i) => (
            <li key={d.slug} className="border-t border-line py-4">
              <div className="grid gap-2 md:grid-cols-[minmax(0,40rem)_minmax(9rem,14rem)]">
                <div className="min-w-0">
                  <p className="font-sans text-xs text-muted">{String(i + 1).padStart(2, "0")}</p>
                  {isPlaceSlug(d.slug) ? (
                    <Link href={paths.place(d.slug)} className="text-3xl underline-offset-4 hover:underline">
                      {d.name}
                    </Link>
                  ) : (
                    <h3 className="text-3xl">{d.name}</h3>
                  )}
                  <Ask place={isPlaceSlug(d.slug) ? d.slug : "rome"} passage={`${d.name}. ${presentationSummary(d)}`}>
                    <p className="mt-2 leading-relaxed">{presentationSummary(d)}</p>
                  </Ask>
                  {!isPlaceSlug(d.slug) && <p className="mt-2 font-sans text-sm text-muted">Full chapter coming soon.</p>}
                </div>
                <p className="font-sans text-sm text-muted md:pt-6">
                  {d.goodFor.length ? `Often suits ${travelerList(d.goodFor).join(", ").toLowerCase()}. ` : ""}
                  {d.notForNote ?? "The full chapter will carry the practical notes."}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </section>
    </article>
  );
}
