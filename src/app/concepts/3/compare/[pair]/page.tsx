import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import type { Destination } from "@/lib/types";
import { guidePath } from "@/lib/content";
import { summarize } from "@/lib/ratings";
import { SITE_URL } from "@/lib/site";
import { better } from "@/components/CompareTable";
import { Money } from "@/components/Money";
import { convert } from "@/lib/currency";
import { bestMonthIdx, easeFacets, joinList, MONTHS_SHORT, tierOf, tierTotal } from "../../../_shared/data";
import { bookAhead, fullPairs, pairMetadata, resolveFullPair } from "../../../_shared/guides";
import { cChat, cGuide } from "../../../_shared/paths";
import { AirportSelect, CurrencySelect, FlightTime } from "../../../_shared/prefs";
import { EffortProfile, YearBars } from "../../_ui/charts";
import { Arrow, blackButton, Blocks, boxButton, h2, LineBadge, lineStyle, link, mono } from "../../_ui/line";

type Params = { pair: string };
type Win = "a" | "b" | null;

export const dynamicParams = false;

export function generateStaticParams(): Params[] {
  return fullPairs().map(([a, b]) => ({ pair: `${a.slug}-vs-${b.slug}` }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const r = resolveFullPair((await params).pair);
  return r ? pairMetadata(r[0], r[1]) : {};
}

const LOWER = true; // pragma: allowlist secret

/** One side of a rung: a piece of that place's track, a stop, and the value. A filled stop is ahead. */
function Side({ slug, name, label, ahead, hideLabel, children }: { slug: string; name: string; label: string; ahead: boolean; hideLabel?: boolean; children: ReactNode }) {
  return (
    <div className="relative grid grid-cols-[1.5rem_minmax(0,1fr)] gap-x-2" style={lineStyle(slug)}>
      <span aria-hidden className="relative">
        <span className="absolute inset-y-0 left-1/2 w-1.5 -translate-x-1/2 bg-(--line)" />
        <span className={`absolute top-[1.9rem] left-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-t-ink ${ahead ? "bg-t-ink" : "bg-t-bg"}`} />
      </span>
      <div className="min-w-0 pb-4">
        <p className={`${mono} text-[10px] text-t-muted ${hideLabel ? "invisible" : ""}`} aria-hidden={hideLabel}>
          {label}
        </p>
        <p className={`leading-6 ${ahead ? "font-extrabold" : "font-medium"}`}>
          <span className="sr-only">
            {name}, {label}:{" "}
          </span>
          {children}
          {ahead && <span className="sr-only"> (ahead)</span>}
        </p>
      </div>
    </div>
  );
}

function Rung({ a, b, label, va, vb, win }: { a: Destination; b: Destination; label: string; va: ReactNode; vb: ReactNode; win: Win }) {
  return (
    <li className="grid grid-cols-2 gap-x-3">
      <Side slug={a.slug} name={a.name} label={label} ahead={win === "a"}>
        {va}
      </Side>
      <Side slug={b.slug} name={b.name} label={label} ahead={win === "b"} hideLabel>
        {vb}
      </Side>
    </li>
  );
}

function Phase({ a, b, children }: { a: Destination; b: Destination; children: ReactNode }) {
  return (
    <li className="grid grid-cols-2 gap-x-3">
      {[a, b].map((d, i) => (
        <div key={d.slug} className="relative grid grid-cols-[1.5rem_minmax(0,1fr)] gap-x-2" style={lineStyle(d.slug)}>
          <span aria-hidden className="relative">
            <span className="absolute inset-y-0 left-1/2 w-1.5 -translate-x-1/2 bg-(--line)" />
          </span>
          <div className="pt-3 pb-2">{i === 0 ? <h3 className="text-[1.2rem] leading-tight font-extrabold tracking-[-0.01em]">{children}</h3> : null}</div>
        </div>
      ))}
    </li>
  );
}

const best = (d: Destination) => joinList(bestMonthIdx(d.months ?? []).map((i) => MONTHS_SHORT[i]), "and");
const quickest = (d: Destination) => (d.gettingThere ? Math.min(...d.gettingThere.transfers.map((t) => t.minutes)) : null);
const midUsd = (d: Destination) => {
  const t = tierOf(d, "Mid");
  return t && d.currency ? convert(tierTotal(t), d.currency, "USD") : null;
};

export default async function Compare({ params }: { params: Promise<Params> }) {
  const r = resolveFullPair((await params).pair);
  if (!r) notFound();
  const [a, b] = r;
  const ra = summarize(a);
  const rb = summarize(b);
  const fa = easeFacets(a);
  const fb = easeFacets(b);
  const money = (d: Destination, tier: "Budget" | "Mid") => {
    const t = tierOf(d, tier);
    return t && d.currency ? <Money amount={tierTotal(t)} currency={d.currency} /> : "n/a";
  };
  const easier = better(a.ease?.overall, b.ease?.overall);
  const cheaper = better(midUsd(a), midUsd(b), LOWER);
  const pick = (w: Win) => (w === "a" ? a : w === "b" ? b : null);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: `${a.name} vs ${b.name}`,
    about: [a, b].map((d) => ({ "@type": "Place", name: d.name, url: `${SITE_URL}${guidePath(d)}` })),
  };
  const props = { a, b };

  return (
    <div className="pt-5">
      <nav aria-label="Breadcrumb" className={`${mono} text-t-muted`}>
        <Link href="/concepts/3" className="hover:text-t-ink hover:underline">
          All lines
        </Link>{" "}
        <span aria-hidden>→</span>{" "}
        <span aria-current="page" className="text-t-ink">
          {a.name} vs {b.name}
        </span>
      </nav>
      <article className="mt-6 space-y-12 sm:space-y-14">
        <header className="space-y-3">
          <p className={`${mono} text-t-muted`}>Two lines, side by side</p>
          <h1 className="text-[clamp(2.4rem,11vw,4.75rem)] leading-[0.92] font-black tracking-[-0.04em] text-balance">
            {a.name} vs {b.name}
          </h1>
          <p className="max-w-[40rem] text-[1.125rem] leading-snug sm:text-[1.3rem]">
            {pick(easier) ? `${pick(easier)!.name} is the easier trip.` : "They are equally easy."} {pick(cheaper) ? `${pick(cheaper)!.name} costs less a day.` : ""} The same stops, in trip
            order, on both lines.
          </p>
        </header>

        <section>
          <div className="mb-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
            <span className="inline-flex items-center gap-2">
              <span className="text-t-muted">From</span>
              <AirportSelect className="max-w-[11rem] border-2 border-t-ink bg-t-bg px-2 py-1.5 font-bold" />
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="text-t-muted">Prices in</span>
              <CurrencySelect className="border-2 border-t-ink bg-t-bg px-2 py-1.5 font-bold" />
            </span>
          </div>
          <div className="sticky top-0 z-10 grid grid-cols-2 gap-x-3 border-b-2 border-t-ink bg-t-bg py-2">
            {[a, b].map((d) => (
              <p key={d.slug} style={lineStyle(d.slug)}>
                <LineBadge className="text-[13px]">{d.name}</LineBadge>
              </p>
            ))}
          </div>
          <ol aria-label={`${a.name} and ${b.name}, stop by stop`}>
            <Phase {...props}>Before you book</Phase>
            <Rung {...props} label="Ease overall" va={<Blocks value={a.ease?.overall ?? 0} />} vb={<Blocks value={b.ease?.overall ?? 0} />} win={easier} />
            <Rung {...props} label="Best months" va={best(a)} vb={best(b)} win={null} />
            <Rung {...props} label="Mid-range day" va={money(a, "Mid")} vb={money(b, "Mid")} win={cheaper} />
            <Rung
              {...props}
              label="Budget day"
              va={money(a, "Budget")}
              vb={money(b, "Budget")}
              win={better(
                tierOf(a, "Budget") && a.currency ? convert(tierTotal(tierOf(a, "Budget")!), a.currency, "USD") : null,
                tierOf(b, "Budget") && b.currency ? convert(tierTotal(tierOf(b, "Budget")!), b.currency, "USD") : null,
                LOWER,
              )}
            />
            <Rung
              {...props}
              label="US advisory"
              va={a.advisory ? `Level ${a.advisory.level} of 4` : "n/a"}
              vb={b.advisory ? `Level ${b.advisory.level} of 4` : "n/a"}
              win={better(a.advisory?.level, b.advisory?.level, LOWER)}
            />
            <Rung {...props} label="Sights to book ahead" va={bookAhead(a.slug).length} vb={bookAhead(b.slug).length} win={better(bookAhead(a.slug).length, bookAhead(b.slug).length, LOWER)} />
            <Phase {...props}>Getting there</Phase>
            <Rung {...props} label="Flight from home" va={<FlightTime to={a} />} vb={<FlightTime to={b} />} win={null} />
            <Rung
              {...props}
              label="Airport to center"
              va={quickest(a) !== null ? `${quickest(a)} min` : "n/a"}
              vb={quickest(b) !== null ? `${quickest(b)} min` : "n/a"}
              win={better(quickest(a), quickest(b), LOWER)}
            />
            {fa
              .filter((f) => f.key === "arrival" || f.key === "language")
              .map((f) => {
                const g = fb.find((x) => x.key === f.key);
                return <Rung key={f.key} {...props} label={f.label} va={<Blocks value={f.score} />} vb={<Blocks value={g?.score ?? 0} />} win={better(f.score, g?.score)} />;
              })}
            <Phase {...props}>On the ground</Phase>
            <Rung {...props} label="Days to give it" va={a.daysNeeded} vb={b.daysNeeded} win={null} />
            {fa
              .filter((f) => f.key === "gettingAround" || f.key === "safety" || f.key === "accessibility")
              .map((f) => {
                const g = fb.find((x) => x.key === f.key);
                return <Rung key={f.key} {...props} label={f.label} va={<Blocks value={f.score} />} vb={<Blocks value={g?.score ?? 0} />} win={better(f.score, g?.score)} />;
              })}
            <Phase {...props}>Afterwards</Phase>
            <Rung
              {...props}
              label={`Rated by ${ra.count} and ${rb.count} reviews`}
              va={`${ra.overall?.toFixed(1) ?? "n/a"} of 5`}
              vb={`${rb.overall?.toFixed(1) ?? "n/a"} of 5`}
              win={better(ra.overall, rb.overall)}
            />
          </ol>
          <div className="grid grid-cols-2 gap-x-3">
            {[a, b].map((d) => (
              <div key={d.slug} className="grid grid-cols-[1.5rem_minmax(0,1fr)] gap-x-2">
                <span aria-hidden className="flex justify-center">
                  <span className="h-2 w-6 bg-t-ink" />
                </span>
                <Link href={cGuide(3, d)} className={`-mt-1.5 text-[15px] ${link}`}>
                  {d.name} guide
                </Link>
              </div>
            ))}
          </div>
          <p className="mt-4 text-[13px] text-t-muted">A filled stop is ahead on that row. Open stops are level, or a matter of taste. Flight times follow your airport.</p>
        </section>

        <section>
          <h2 className={h2}>Where the effort is</h2>
          <p className="mt-1.5 mb-5 max-w-[40rem] text-[15px] text-t-muted">Both trips on one profile, in trip order. Flat is easy, a climb is hard work.</p>
          <p className="mb-3 flex flex-wrap gap-2">
            {[a, b].map((d) => (
              <span key={d.slug} style={lineStyle(d.slug)}>
                <LineBadge>{d.name}</LineBadge>
              </span>
            ))}
          </p>
          <EffortProfile series={[a, b].map((d) => ({ slug: d.slug, name: d.name, facets: easeFacets(d) }))} />
          <ol className="mt-3 grid grid-cols-2 gap-x-6 gap-y-1 text-[15px] sm:grid-cols-3">
            {fa.map((f, i) => (
              <li key={f.key}>
                <span className={`${mono} mr-2`}>{i + 1}</span>
                {f.label}
              </li>
            ))}
          </ol>
        </section>

        <section>
          <h2 className={h2}>The year on each line</h2>
          <p className="mt-1.5 mb-5 max-w-[40rem] text-[15px] text-t-muted">Each month out of 5 for weather, crowds and prices together. The best months are in the line&apos;s color.</p>
          <div className="grid gap-x-8 gap-y-6 sm:grid-cols-2">
            {[a, b].map((d) => (
              <div key={d.slug} style={lineStyle(d.slug)}>
                <p className="mb-2">
                  <LineBadge>{d.name}</LineBadge>
                </p>
                <YearBars months={d.months ?? []} slug={d.slug} label={`${d.name}, month by month, out of 5`} />
              </div>
            ))}
          </div>
        </section>

        <p className="flex flex-wrap gap-2">
          <Link href={`${cChat(3, a.slug)}?q=${encodeURIComponent(`Help me choose between ${a.name} and ${b.name}`)}`} className={blackButton}>
            Ask the planner to help you choose <Arrow />
          </Link>
          <Link href={cGuide(3, a)} className={boxButton}>
            Ride the {a.name} line
          </Link>
          <Link href={cGuide(3, b)} className={boxButton}>
            Ride the {b.name} line
          </Link>
        </p>
      </article>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </div>
  );
}
