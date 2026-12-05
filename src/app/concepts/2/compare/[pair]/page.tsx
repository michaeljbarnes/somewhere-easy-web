import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Destination } from "@/lib/types";
import { guidePath } from "@/app/concepts/_shared/content";
import { summarize } from "@/lib/ratings";
import { SITE_URL } from "@/lib/site";
import { Money } from "@/components/Money";
import { bestMonthIdx, joinList, MONTHS_SHORT, tierOf, tierTotal, tripNotes } from "../../../_shared/data";
import { bookAhead, fullPairs, pairMetadata, resolveFullPair } from "../../../_shared/guides";
import { cGuide } from "../../../_shared/paths";
import { CurrencySelect, FlightTime } from "../../../_shared/prefs";
import { AskButton } from "../../_ui/AskDock";
import { fitSource, fmt, SOFT, stepOf } from "../../_ui/fit";
import { FitDuel, FitMatrix, MonthRibbons } from "../../_ui/islands";
import { Arrow, card, lineButton, Section, solidButton } from "../../_ui/kit";
import { LensBar } from "../../_ui/lens";

type Params = { pair: string };

export const dynamicParams = false;

export function generateStaticParams(): Params[] {
  return fullPairs().map(([a, b]) => ({ pair: `${a.slug}-vs-${b.slug}` }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const r = resolveFullPair((await params).pair);
  return r ? pairMetadata(r[0], r[1]) : {};
}

function ScoreCell({ v }: { v: number | null | undefined }) {
  if (v === null || v === undefined) return <span className="text-l-muted">n/a</span>;
  return (
    <span className={`inline-flex min-h-9 min-w-12 items-center justify-center rounded-xl px-2 font-l-display font-bold tabular-nums ${SOFT[stepOf(v)]}`}>
      {fmt(v)}
    </span>
  );
}

function Row({ label, note, a, b }: { label: string; note?: string; a: React.ReactNode; b: React.ReactNode }) {
  return (
    <tr className="border-t border-l-line align-top">
      <th scope="row" className="py-3 pr-2 text-left text-[15px] font-semibold">
        {label}
        {note && <span className="block text-[13px] font-normal text-l-muted">{note}</span>}
      </th>
      <td className="w-[5.5rem] py-3 pl-1 text-center text-[15px] sm:w-40">{a}</td>
      <td className="w-[5.5rem] py-3 pl-1 text-center text-[15px] sm:w-40">{b}</td>
    </tr>
  );
}

function Table({ a, b, caption, children }: { a: Destination; b: Destination; caption: string; children: React.ReactNode }) {
  return (
    <table className="w-full">
      <caption className="sr-only">{caption}</caption>
      <thead>
        <tr className="text-[13px] text-l-muted">
          <td />
          <th scope="col" className="pb-2 text-center font-semibold">
            {a.name}
          </th>
          <th scope="col" className="pb-2 text-center font-semibold">
            {b.name}
          </th>
        </tr>
      </thead>
      <tbody>{children}</tbody>
    </table>
  );
}

const best = (d: Destination) => joinList(bestMonthIdx(d.months ?? []).map((i) => MONTHS_SHORT[i]), "and");
const fastest = (d: Destination) => (d.gettingThere ? `${Math.min(...d.gettingThere.transfers.map((t) => t.minutes))} min` : "n/a");

export default async function Compare({ params }: { params: Promise<Params> }) {
  const r = resolveFullPair((await params).pair);
  if (!r) notFound();
  const [a, b] = r;
  const ra = summarize(a);
  const rb = summarize(b);
  const na = tripNotes(a);
  const nb = tripNotes(b);
  const money = (d: Destination, tier: "Budget" | "Mid") => {
    const t = tierOf(d, tier);
    return t && d.currency ? <Money amount={tierTotal(t)} currency={d.currency} /> : "n/a";
  };
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: `${a.name} vs ${b.name}`,
    about: [a, b].map((d) => ({ "@type": "Place", name: d.name, url: `${SITE_URL}${guidePath(d)}` })),
  };

  return (
    <div className="pt-2">
      <nav aria-label="Breadcrumb" className="text-[13px] text-l-muted">
        <Link href="/concepts/2" className="hover:text-l-ink hover:underline">
          Home
        </Link>{" "}
        <span aria-hidden>›</span>{" "}
        <span aria-current="page" className="font-semibold text-l-ink">
          {a.name} vs {b.name}
        </span>
      </nav>
      <LensBar />
      <article className="mt-6 space-y-10">
        <header className="space-y-4">
          <h1 className="font-l-display text-[clamp(2.4rem,11vw,4.5rem)] leading-[0.95] font-extrabold tracking-[-0.04em] text-balance">
            {a.name} vs {b.name}
          </h1>
          <p className="max-w-[40rem] text-[1.125rem] leading-snug text-l-muted sm:text-[1.25rem]">
            The honest answer depends on who&apos;s going and when. Set your lens and the comparison re-reads itself.
          </p>
        </header>

        <FitDuel
          a={{ name: a.name, href: cGuide(2, a), src: fitSource(a), notFor: a.notFor }}
          b={{ name: b.name, href: cGuide(2, b), src: fitSource(b), notFor: b.notFor }}
        />

        <div className="grid gap-x-6 gap-y-10 lg:grid-cols-2">
          <Section title="By who's going" note="Fit out of 5. Tap a row to compare as that traveler.">
            <div className={card}>
              <FitMatrix
                cols={[a, b].map((d) => ({ name: d.name, href: cGuide(2, d), who: d.travelerFit ?? {} }))}
                caption={`How well ${a.name} and ${b.name} suit each kind of traveler, out of 5`}
              />
            </div>
          </Section>
          <div className="space-y-10">
            <Section title="By month" note="Weather, crowds and prices together.">
              <div className={card}>
                <MonthRibbons rows={[a, b].map((d) => ({ name: d.name, months: (d.months ?? []).map((m) => m.rating) }))} />
              </div>
            </Section>
            <Section title="Already worked out for both" note="In the order a trip meets it.">
              <ul className={`${card} divide-y divide-l-line`}>
                {na.map((f, i) => (
                  <li key={f.key} className="py-3.5 first:pt-0 last:pb-0">
                    <h3 className="text-[15px] font-semibold">{f.label}</h3>
                    <div className="mt-1.5 grid grid-cols-2 gap-x-4">
                      {[
                        [a.name, f.note],
                        [b.name, nb[i]?.note ?? "n/a"],
                      ].map(([place, note]) => (
                        <p key={place} className="text-sm leading-snug">
                          <span className="block text-[13px] font-semibold text-l-muted">{place}</span>
                          {note}
                        </p>
                      ))}
                    </div>
                  </li>
                ))}
              </ul>
            </Section>
          </div>
        </div>

        <Section title="The practical side">
          <div className={card}>
            <div className="mb-3 flex flex-wrap items-center gap-2 text-sm">
              <span className="text-l-muted">Prices in</span>
              <CurrencySelect className="rounded-full border border-l-edge bg-l-card px-3 py-1.5 text-sm font-semibold" />
            </div>
            <Table a={a} b={b} caption={`Practical facts for ${a.name} and ${b.name}`}>
              <Row label="Flight from home" note="From the airport in your lens" a={<FlightTime to={a} />} b={<FlightTime to={b} />} />
              <Row label="Airport to the center" note="Fastest option" a={fastest(a)} b={fastest(b)} />
              <Row label="Best months" a={best(a)} b={best(b)} />
              <Row label="Days to give it" a={a.daysNeeded} b={b.daysNeeded} />
              <Row label="Mid-range day" note="Per person" a={money(a, "Mid")} b={money(b, "Mid")} />
              <Row label="Budget day" note="Per person" a={money(a, "Budget")} b={money(b, "Budget")} />
              <Row label="To book ahead" a={`${bookAhead(a.slug).length} sights`} b={`${bookAhead(b.slug).length} sights`} />
              <Row label="US advisory" note="1 is lowest, 4 is highest" a={a.advisory ? `Level ${a.advisory.level}` : "n/a"} b={b.advisory ? `Level ${b.advisory.level}` : "n/a"} />
              <Row label="Rated" note="Experts and travelers" a={<ScoreCell v={ra.overall} />} b={<ScoreCell v={rb.overall} />} />
            </Table>
          </div>
        </Section>

        <div className="flex flex-wrap gap-2.5">
          <AskButton question={`Help me choose between ${a.name} and ${b.name}`} className={solidButton}>
            Ask the planner to help you choose <Arrow />
          </AskButton>
          <Link href={cGuide(2, a)} className={lineButton}>
            {a.name} guide
          </Link>
          <Link href={cGuide(2, b)} className={lineButton}>
            {b.name} guide
          </Link>
        </div>
      </article>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </div>
  );
}
