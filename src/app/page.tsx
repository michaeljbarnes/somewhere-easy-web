import Link from "next/link";
import { pairLink } from "@/lib/compare";
import { guidePhoto } from "@/lib/photos";
import { guidePins } from "@/lib/pins";
import { atlas, bestMonths, fullGuides, getDestination, guidePath, hubChildren, visitable } from "@/lib/shown";
import { AskUs } from "@/components/AskUs";
import { button, Note, Part, Photo, RowLink, Rows, Sheet, small, title } from "@/components/kit";
import { SketchMap } from "@/components/SketchMap";

export default function Home() {
  const full = fullGuides();
  const places = visitable();
  const countries = atlas().flatMap((r) => r.countries.map((c) => c.country));
  const europe = getDestination("europe");
  return (
    <>
      <header className="grid gap-x-12 gap-y-9 pt-8 pb-10 sm:pt-12 sm:pb-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)] lg:items-start">
        <div>
          <h1 className={title}>Get somewhere, easily.</h1>
          <p className="mt-4 max-w-[36rem] text-[1.25rem] leading-[1.45] text-pretty sm:text-[1.375rem]">
            Friendly, practical travel guides: where to go, when to go and what to book before you fly. Pick a country, or go straight to a city.
          </p>
          <p className="mt-6">
            <Link href="/guides" className={button}>
              Browse all guides
            </Link>
          </p>
          <Note className="mt-6">Red pins on the map have a full guide. Start there.</Note>
        </div>
        <SketchMap
          id="europe"
          pins={guidePins(places)}
          alt={`Sketch map of Europe with a pin for each place we cover: ${places.map((x) => x.name).join(", ")}.`}
          caption="The places we cover so far."
        />
      </header>

      <Sheet>
        <Part id="full" title="Start with a full guide" intro="Each one covers a city in ten short sections, from when to go to what it costs.">
          <ul className="grid gap-x-12 gap-y-12 md:grid-cols-2">
            {full.map((d) => {
              const photo = guidePhoto(d.slug);
              return (
                <li key={d.slug}>
                  <h3>
                    <Link href={guidePath(d)} className="inline-flex min-h-11 items-center gap-2 text-[2rem] leading-none font-extrabold uppercase [font-stretch:75%] hover:bg-sun">
                      {d.name} <span aria-hidden>→</span>
                    </Link>
                  </h3>
                  <p className="mt-1 text-[1.0625rem] leading-relaxed">{d.summary}</p>
                  <p className={`${small} mt-2`}>
                    {d.daysNeeded} days · Best in {bestMonths(d)}
                  </p>
                  {photo && <Photo photo={photo} sizes="(min-width: 768px) 28rem, 100vw" shape="aspect-[3/2]" className="mt-4" />}
                </li>
              );
            })}
          </ul>
        </Part>

        <Part id="countries" title="Browse by country">
          <Rows className="max-w-[46rem]">
            {countries.map((c) => {
              const n = hubChildren(c).length;
              return <RowLink key={c.slug} href={guidePath(c)} title={c.name} tag={`${n} ${n === 1 ? "place" : "places"}`} text={c.summary} />;
            })}
          </Rows>
        </Part>

        <Part id="compare" title="Torn between two places?">
          <Rows className="max-w-[46rem]">
            {full.length > 1 && <RowLink {...pairLink(full[0].slug, full[1].slug)} text="The two side by side, on the questions people ask us most." />}
            <RowLink href="/compare" title="Compare any two places" text="Pick two cities, or two neighborhoods to stay in." />
          </Rows>
        </Part>
      </Sheet>

      {europe && <AskUs d={europe} />}
    </>
  );
}
