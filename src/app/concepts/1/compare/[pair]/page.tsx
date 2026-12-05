import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import type { Destination } from "@/lib/types";
import { TRAVELER_TYPE_LABELS, TRAVELER_TYPES } from "@/lib/types";
import { bestMonths, guidePath, placesFor } from "@/lib/content";
import { convert } from "@/lib/currency";
import { summarize } from "@/lib/ratings";
import { SITE_URL } from "@/lib/site";
import { better } from "@/components/CompareTable";
import { Money } from "@/components/Money";
import { easeFacets, joinList, MONTHS_LONG, MONTHS_SHORT, tierOf, tierTotal } from "../../../_shared/data";
import { bookAhead, fullPairs, pairMetadata, resolveFullPair } from "../../../_shared/guides";
import { cChat, cGuide } from "../../../_shared/paths";
import { AirportSelect, CurrencySelect, FlightTime } from "../../../_shared/prefs";
import { Arrow, Evidence, Label, lineButton, Mark, penButton, Reason, Ticks, Verdict } from "../../_ui/kit";

type Params = { pair: string };
type Win = "a" | "b" | null;
interface Row {
  label: string;
  note?: string;
  a: ReactNode;
  b: ReactNode;
  win?: Win;
}

export const dynamicParams = false;

export function generateStaticParams(): Params[] {
  return fullPairs().map(([a, b]) => ({ pair: `${a.slug}-vs-${b.slug}` }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const r = resolveFullPair((await params).pair);
  return r ? pairMetadata(r[0], r[1]) : {};
}

const midUsd = (d: Destination) => {
  const m = tierOf(d, "Mid");
  return m && d.currency ? convert(tierTotal(m), d.currency, "USD") : null;
};

function score(v: number | undefined, note?: string): ReactNode {
  if (v === undefined) return "–";
  return (
    <>
      <span className="inline-flex items-center gap-2 font-b-mono text-xs">
        <Ticks value={v} /> {v}/5
      </span>
      {note && <span className="mt-1 block text-sm text-b-muted">{note}</span>}
    </>
  );
}

function Rows({ rows }: { rows: Row[] }) {
  return (
    <ul className="divide-y divide-b-line border-y border-b-line">
      {rows.map((r) => (
        <li key={r.label} className="grid grid-cols-2 gap-x-5 gap-y-1 py-3 sm:grid-cols-[12rem_minmax(0,1fr)_minmax(0,1fr)]">
          <div className="col-span-2 text-sm text-b-muted sm:col-span-1">
            {r.label}
            {r.note && <span className="block text-xs">{r.note}</span>}
          </div>
          {(["a", "b"] as const).map((side) => (
            <div key={side} className={`min-w-0 text-[15px] ${r.win === side ? "font-medium" : ""}`}>
              {r.win === side && (
                <span className="mr-1.5 inline-block align-baseline font-b-mono text-[10px] tracking-[0.1em] uppercase">
                  <Mark>Ahead</Mark>
                </span>
              )}
              {r[side]}
            </div>
          ))}
        </li>
      ))}
    </ul>
  );
}

function Ribbon({ d, best }: { d: Destination; best: boolean[] }) {
  return (
    <div>
      <p className="font-b-display text-xl">{d.name}</p>
      <ol className="mt-1.5 grid grid-cols-12 gap-px overflow-hidden rounded-md border border-b-ink bg-b-ink">
        {d.months!.map((m, i) => (
          <li
            key={i}
            aria-label={`${MONTHS_LONG[i]}: ${m.rating} of 5${best[i] ? ", ahead" : ""}`}
            className={`flex flex-col items-center py-1.5 ${m.rating >= 5 ? "bg-b-mark" : m.rating >= 4 ? "bg-b-pen-soft" : "bg-b-paper"}`}
          >
            <span aria-hidden className="font-b-mono text-[10px] text-b-muted">
              {MONTHS_SHORT[i][0]}
            </span>
            <span aria-hidden className={`text-sm tabular-nums ${best[i] ? "font-bold underline underline-offset-2" : ""}`}>
              {m.rating}
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}

export default async function ComparePage({ params }: { params: Promise<Params> }) {
  const r = resolveFullPair((await params).pair);
  if (!r) notFound();
  const [a, b] = r;
  const ra = summarize(a);
  const rb = summarize(b);
  const fa = easeFacets(a);
  const fb = easeFacets(b);

  const go: Row[] = [
    { label: "Ease overall", a: score(a.ease?.overall), b: score(b.ease?.overall), win: better(a.ease?.overall, b.ease?.overall) },
    ...fa.map((f, i) => ({ label: f.label, a: score(f.score, f.note), b: score(fb[i].score, fb[i].note), win: better(f.score, fb[i].score) })),
    {
      label: "Overall rating",
      note: "experts and travelers",
      a: ra.overall !== null ? `${ra.overall.toFixed(1)} of 5` : "–",
      b: rb.overall !== null ? `${rb.overall.toFixed(1)} of 5` : "–",
      win: better(ra.overall, rb.overall),
    },
    {
      label: "US advisory",
      note: "1 is lowest",
      a: a.advisory ? `Level ${a.advisory.level}` : "–",
      b: b.advisory ? `Level ${b.advisory.level}` : "–",
      win: better(a.advisory?.level, b.advisory?.level, true), // pragma: allowlist secret
    },
  ];

  const count = (d: Destination) => placesFor(d.slug).filter((p) => p.tier === "must-see").length;
  const days: Row[] = [
    { label: "Days needed", a: a.daysNeeded ?? "–", b: b.daysNeeded ?? "–" },
    { label: "Must-sees", a: count(a), b: count(b) },
    {
      label: "To book before you fly",
      note: "fewer is easier",
      a: bookAhead(a.slug).length,
      b: bookAhead(b.slug).length,
      win: better(bookAhead(a.slug).length, bookAhead(b.slug).length, true), // pragma: allowlist secret
    },
  ];

  const who: Row[] = TRAVELER_TYPES.map((t) => ({
    label: TRAVELER_TYPE_LABELS[t],
    a: score(a.travelerFit?.[t]),
    b: score(b.travelerFit?.[t]),
    win: better(a.travelerFit?.[t], b.travelerFit?.[t]),
  }));

  const money = (d: Destination, tier: "Mid" | "Budget") => {
    const t = tierOf(d, tier);
    return t && d.currency ? <Money amount={tierTotal(t)} currency={d.currency} /> : "–";
  };
  const cost: Row[] = [
    { label: "Mid-range, per day", note: "per person", a: money(a, "Mid"), b: money(b, "Mid"), win: better(midUsd(a), midUsd(b), true) }, // pragma: allowlist secret
    { label: "Careful, per day", note: "per person", a: money(a, "Budget"), b: money(b, "Budget") },
    { label: "Flight from you", a: <FlightTime to={a} />, b: <FlightTime to={b} /> },
    {
      label: "Airport to center",
      note: "fastest option",
      a: a.gettingThere ? `${Math.min(...a.gettingThere.transfers.map((t) => t.minutes))} min` : "–",
      b: b.gettingThere ? `${Math.min(...b.gettingThere.transfers.map((t) => t.minutes))} min` : "–",
      win:
        a.gettingThere && b.gettingThere
          ? better(Math.min(...a.gettingThere.transfers.map((t) => t.minutes)), Math.min(...b.gettingThere.transfers.map((t) => t.minutes)), true) // pragma: allowlist secret
          : null,
    },
  ];

  const monthWins = MONTHS_LONG.map((_, i) => better(a.months?.[i].rating, b.months?.[i].rating));
  const all = [...go, ...days, ...who, ...cost];
  const winsA = all.filter((x) => x.win === "a").length + monthWins.filter((w) => w === "a").length;
  const winsB = all.filter((x) => x.win === "b").length + monthWins.filter((w) => w === "b").length;
  const level = all.filter((x) => x.win === null).length + monthWins.filter((w) => w === null).length;
  const total = winsA + winsB + level;

  const name = (w: Win) => (w === "a" ? a.name : b.name);
  const verdict: ReactNode[] = [];
  const easier = better(a.ease?.overall, b.ease?.overall);
  const cheaper = better(midUsd(a), midUsd(b), true); // pragma: allowlist secret
  const rated = better(ra.overall, rb.overall);
  if (easier) verdict.push(<><Mark>{name(easier)}</Mark> is easier.</>);
  if (cheaper) verdict.push(<><Mark>{name(cheaper)}</Mark> costs less.</>);
  if (rated && verdict.length < 2) verdict.push(<><Mark>{name(rated)}</Mark> rates higher.</>);

  const say: Record<string, string> = {
    "Ease overall": "overall ease",
    "Overall rating": "higher ratings",
    "US advisory": "a lower advisory level",
    "Mid-range, per day": "lower daily costs",
    "Airport to center": "a quicker ride in from the airport",
  };
  const leads = (side: "a" | "b") => go.concat(cost).filter((x) => x.win === side).map((x) => say[x.label] ?? x.label.toLowerCase());
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: `${a.name} vs ${b.name}`,
    about: [a, b].map((d) => ({ "@type": "Place", name: d.name, url: `${SITE_URL}${guidePath(d)}` })),
  };
  const ask = `Help me choose between ${a.name} and ${b.name}.`;

  return (
    <div className="pt-6">
      <nav aria-label="Breadcrumb" className="font-b-mono text-[11px] tracking-[0.08em] text-b-muted uppercase">
        Compare / <span className="text-b-ink">{a.name} vs {b.name}</span>
      </nav>

      <article className="mt-10 space-y-12 sm:mt-14 sm:space-y-16">
        <div className="space-y-5">
          <header>
            <Label>One decision: which</Label>
            <h1 className="mt-1.5 font-b-display text-[1.5rem] leading-tight italic">
              {a.name} vs {b.name}
            </h1>
          </header>
          <Verdict>
            {verdict.length
              ? verdict.map((v, i) => (
                  <span key={i}>
                    {i > 0 && " "}
                    {v}
                  </span>
                ))
              : "It's close on the basics."}
          </Verdict>
          <Reason>
            {(["a", "b"] as const)
              .filter((s) => leads(s).length)
              .map((s) => `Pick ${name(s)} for ${joinList(leads(s).slice(0, 4), "and")}.`)
              .join(" ")}
          </Reason>

          <div className="max-w-[40rem]">
            <div className="flex h-3 overflow-hidden rounded-full border border-b-ink" role="img" aria-label={`${a.name} is ahead on ${winsA} of ${total} points, ${b.name} on ${winsB}, level on ${level}.`}>
              <span className="bg-b-ink" style={{ width: `${(winsA / total) * 100}%` }} />
              <span className="bg-b-paper" style={{ width: `${(level / total) * 100}%` }} />
              <span className="bg-b-pen" style={{ width: `${(winsB / total) * 100}%` }} />
            </div>
            <p className="mt-2 flex flex-wrap justify-between gap-x-4 font-b-mono text-xs">
              <span>
                {a.name} ahead on {winsA}
              </span>
              <span className="text-b-muted">level on {level}</span>
              <span className="text-b-pen">
                {b.name} ahead on {winsB}
              </span>
            </p>
          </div>
        </div>

        <div className="sticky top-0 z-10 -mx-5 mt-8! border-b border-b-ink bg-b-paper/95 px-5 py-2 backdrop-blur-sm">
          <div className="grid grid-cols-2 gap-x-5 sm:grid-cols-[12rem_minmax(0,1fr)_minmax(0,1fr)]">
            <span className="hidden sm:block" />
            <span className="font-b-display text-2xl leading-none italic">{a.name}</span>
            <span className="font-b-display text-2xl leading-none italic">{b.name}</span>
          </div>
        </div>

        <Evidence title="Go? How easy each one is" note="Out of 5">
          <Rows rows={go} />
        </Evidence>

        <Evidence title="When? Month by month" note="Weather, crowds and prices together, out of 5">
          <div className="space-y-4">
            <Ribbon d={a} best={monthWins.map((w) => w === "a")} />
            <Ribbon d={b} best={monthWins.map((w) => w === "b")} />
            <p className="text-sm text-b-muted">
              Best in {a.name}: {bestMonths(a)}. Best in {b.name}: {bestMonths(b)}. The underlined number is the better place that month.
            </p>
          </div>
        </Evidence>

        <Evidence title="How long? What each one asks of you">
          <Rows rows={days} />
        </Evidence>

        <Evidence title="For whom? How each one suits" note="Out of 5">
          <Rows rows={who} />
        </Evidence>

        <Evidence
          title="Cost and distance"
          note={
            <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <label className="inline-flex items-center gap-1.5">
                From
                <AirportSelect className="max-w-[9.5rem] rounded-md border border-b-edge bg-b-card px-1.5 py-1 text-sm text-b-ink" />
              </label>
              <label className="inline-flex items-center gap-1.5">
                in
                <CurrencySelect className="rounded-md border border-b-edge bg-b-card px-1.5 py-1 text-sm text-b-ink" />
              </label>
            </span>
          }
        >
          <Rows rows={cost} />
        </Evidence>

        <section className="rounded-lg border border-b-ink bg-b-card p-5 sm:p-7">
          <Label>Your call</Label>
          <p className="mt-1 font-b-display text-[1.8rem] leading-tight">Which one goes in your brief?</p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link href={cGuide(1, a)} className={penButton}>
              {a.name} <Arrow />
            </Link>
            <Link href={cGuide(1, b)} className={penButton}>
              {b.name} <Arrow />
            </Link>
            <Link href={`${cChat(1, a.slug)}?q=${encodeURIComponent(ask)}`} className={lineButton}>
              Still torn. Ask the planner
            </Link>
          </div>
        </section>
      </article>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </div>
  );
}
