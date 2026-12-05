"use client";

// The parts of a page that re-read themselves for the lens. Each renders the
// neutral guide on the server, then reorders or highlights once the lens loads.

import Link from "next/link";
import { useEffect, useState } from "react";
import { TRAVELER_TYPES, type AnnualEvent, type BudgetTier, type MonthInfo, type Neighborhood, type TravelerReview, type TravelerType } from "@/lib/types";
import { Money } from "@/components/Money";
import { cToF, MONTHS_LONG, MONTHS_SHORT, reviewMonth, tierTotal, TRAVELER_SHORT, type TripNote } from "../../_shared/data";
import { FlightTime, HomeCity, type FlightTarget } from "../../_shared/prefs";
import { canFit, computeFit, fitWord, fmt, INK, lensPhrase, MATTERS, SOFT, stepOf, STRONG, WHO_PHRASE, WHO_PLURAL, type FitSource } from "./fit";
import { Arrow, h3, Tag } from "./kit";
import { FitChip, LensSentence, useLens } from "./lens";

/* ---------- Places, sorted by fit once there is a lens ---------- */

export interface RankItem {
  slug: string;
  name: string;
  where: string;
  href: string;
  summary: string;
  src: FitSource;
  goodFor: TravelerType[];
  notFor: TravelerType[];
  target: FlightTarget;
  days?: string;
}

export function RankedPlaces({ items }: { items: RankItem[] }) {
  const { lens } = useLens();
  const scored = items.map((it) => ({ it, fit: computeFit(it.src, lens) }));
  // Array sort is stable, so places keep the guide's own order until a lens gives them a fit.
  const ranked = scored.filter((x) => canFit(x.it.src)).sort((a, b) => (b.fit?.score ?? 0) - (a.fit?.score ?? 0));
  const rest = scored.filter((x) => !canFit(x.it.src));
  const phrase = lensPhrase(lens);

  return (
    <div className="space-y-3">
      <ol className="grid gap-3 lg:grid-cols-2">
        {ranked.map(({ it, fit }, i) => (
          <li key={it.slug}>
            <Link href={it.href} className="group flex h-full items-start gap-4 rounded-3xl bg-l-card p-5 hover:shadow-[0_0_0_2px_var(--color-l-ink)] sm:p-6">
              <FitChip src={it.src} size="lg" />
              <div className="min-w-0 flex-1">
                <p className="text-[13px] font-semibold text-l-muted">
                  {fit ? `${i + 1}. ` : ""}
                  {it.where}
                </p>
                <h3 className="font-l-display text-[1.75rem] leading-none font-bold tracking-[-0.025em]">{it.name}</h3>
                {fit && (
                  <p className={`mt-1.5 text-[15px] font-bold ${INK[stepOf(fit.score)]}`}>
                    {fitWord(fit.score)} for {phrase}
                  </p>
                )}
                <p className="mt-2 text-[15px] text-l-muted">{it.summary}</p>
                <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
                  <span>
                    <FlightTime to={it.target} /> from <HomeCity />
                  </span>
                  {it.days && <span>{it.days} days</span>}
                  <span className="ml-auto inline-flex items-center gap-1.5 font-semibold">
                    Read the guide <Arrow />
                  </span>
                </p>
              </div>
            </Link>
          </li>
        ))}
      </ol>
      {rest.length > 0 && (
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {rest.map(({ it }) => {
            const good = lens.who && it.goodFor.includes(lens.who);
            const bad = lens.who && it.notFor.includes(lens.who);
            return (
              <li key={it.slug}>
                <Link href={it.href} className="flex h-full items-start gap-3 rounded-2xl border border-dashed border-l-edge p-4 hover:border-solid hover:border-l-ink">
                  <div className="min-w-0 flex-1">
                    <p className="text-[13px] text-l-muted">{it.where}</p>
                    <h3 className={h3}>{it.name}</h3>
                    <p className="mt-1 text-sm text-l-muted">
                      <FlightTime to={it.target} how={false} /> from <HomeCity />
                    </p>
                  </div>
                  {good ? <Tag tone="match">Suits {WHO_PLURAL[lens.who!]}</Tag> : bad ? <Tag tone="warn">Less suited to {WHO_PLURAL[lens.who!]}</Tag> : <Tag>Guide on the way</Tag>}
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

/* ---------- Who it suits ---------- */

export function FitMatrix({ cols, caption }: { cols: { name: string; href?: string; who: Partial<Record<TravelerType, number>> }[]; caption: string }) {
  const { lens, setWho } = useLens();
  const types = TRAVELER_TYPES.filter((t) => cols.some((c) => c.who[t] !== undefined));
  return (
    <table className="w-full border-separate border-spacing-y-1 text-left">
      <caption className="sr-only">{caption}</caption>
      <thead>
        <tr className="text-[13px] text-l-muted">
          <th scope="col" className="pb-1 font-semibold">
            Who&apos;s going
          </th>
          {cols.map((c) => (
            <th key={c.name} scope="col" className="w-[4.5rem] pb-1 text-center font-semibold sm:w-24">
              {c.href ? (
                <Link href={c.href} className="underline underline-offset-2">
                  {c.name}
                </Link>
              ) : (
                c.name
              )}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {types.map((t) => {
          const on = lens.who === t;
          return (
            <tr key={t}>
              <th scope="row" className="py-0 pr-2 font-normal">
                <button
                  type="button"
                  aria-pressed={on}
                  onClick={() => setWho(on ? null : t)}
                  className={`flex min-h-11 w-full items-center gap-2 rounded-xl px-3 text-left text-[15px] ${on ? "bg-l-ink font-bold text-white" : "hover:bg-l-bg"}`}
                >
                  <span className="min-w-0 flex-1">{TRAVELER_SHORT[t]}</span>
                  {on && <span className="text-xs font-semibold">You</span>}
                </button>
              </th>
              {cols.map((c) => {
                const v = c.who[t];
                return (
                  <td key={c.name} className="px-0.5 py-0">
                    {v === undefined ? (
                      <span className="flex min-h-11 items-center justify-center text-l-muted">·</span>
                    ) : (
                      <span className={`flex min-h-11 items-center justify-center rounded-xl font-l-display text-[1.05rem] font-bold tabular-nums ${on ? STRONG[stepOf(v)] : SOFT[stepOf(v)]}`}>
                        {fmt(v)}
                      </span>
                    )}
                  </td>
                );
              })}
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

/* ---------- The year, one row per place ---------- */

export function MonthRibbons({ rows }: { rows: { name: string; months: number[] }[] }) {
  const { lens, setMonth } = useLens();
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-12 gap-0.5" role="group" aria-label="Pick your month">
        {MONTHS_SHORT.map((m, i) => (
          <button
            key={m}
            type="button"
            aria-pressed={lens.month === i}
            onClick={() => setMonth(lens.month === i ? null : i)}
            className={`min-h-9 rounded-md text-[11px] font-bold sm:text-[13px] ${lens.month === i ? "bg-l-ink text-white" : "text-l-muted hover:bg-l-bg hover:text-l-ink"}`}
          >
            <span aria-hidden className="sm:hidden">
              {m[0]}
            </span>
            <span className="sr-only sm:not-sr-only">{m}</span>
          </button>
        ))}
      </div>
      {rows.map((r) => (
        <div key={r.name}>
          <p className="mb-1 text-[13px] font-semibold">{r.name}</p>
          <ol className="grid grid-cols-12 gap-0.5" aria-label={`${r.name}, month by month, out of 5`}>
            {r.months.map((v, i) => (
              <li
                key={i}
                className={`flex min-h-9 items-center justify-center rounded-md font-l-display text-[13px] font-bold tabular-nums sm:text-[15px] ${lens.month === i ? STRONG[stepOf(v)] : SOFT[stepOf(v)]}`}
              >
                <span className="sr-only">{MONTHS_LONG[i]}: </span>
                {v}
              </li>
            ))}
          </ol>
        </div>
      ))}
      <p className="text-[13px] text-l-muted">Each month out of 5 for weather, crowds and prices together. Tap a month to plan around it.</p>
    </div>
  );
}

/* ---------- Good to know, with what matters to this traveler first ---------- */

export function NoteList({ notes }: { notes: TripNote[] }) {
  const { lens } = useLens();
  const matters = (lens.who && MATTERS[lens.who]) || [];
  const sorted = [...notes].sort((a, b) => Number(matters.includes(b.key)) - Number(matters.includes(a.key)));
  return (
    <ul className="divide-y divide-l-line">
      {sorted.map((f) => (
        <li key={f.key} className="grid gap-x-6 gap-y-1 py-3.5 first:pt-0 last:pb-0 sm:grid-cols-[9.5rem_minmax(0,1fr)]">
          <h3 className="text-[15px] font-semibold">{f.label}</h3>
          <div>
            <p className="text-[17px] leading-snug">{f.note}.</p>
            {matters.includes(f.key) && (
              <p className="mt-1.5">
                <Tag tone="match">Matters most for {WHO_PHRASE[lens.who!]}</Tag>
              </p>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}

/* ---------- When to go ---------- */

const MONTH_WORD = ["", "A month to skip if you can", "Not the best month", "A fair month", "A good month", "One of the best months"];

export function MonthGrid({ name, months }: { name: string; months: MonthInfo[] }) {
  const { lens, setMonth } = useLens();
  const top = Math.max(...months.map((m) => m.rating));
  const shown = lens.month ?? months.findIndex((m) => m.rating === top);
  const m = months[shown];
  const nearby = months
    .map((x, i) => ({ i, rating: x.rating, gap: Math.min(Math.abs(i - shown), 12 - Math.abs(i - shown)) }))
    .filter((x) => x.rating > m.rating)
    .sort((a, b) => a.gap - b.gap || b.rating - a.rating)
    .slice(0, 2);

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-4 gap-1.5 sm:grid-cols-6" role="group" aria-label={`Pick your month in ${name}`}>
        {months.map((x, i) => {
          const on = shown === i;
          return (
            <button
              key={i}
              type="button"
              aria-pressed={lens.month === i}
              onClick={() => setMonth(i)}
              className={`flex min-h-[4.25rem] flex-col items-start justify-between rounded-2xl p-2.5 text-left ${on ? STRONG[stepOf(x.rating)] : SOFT[stepOf(x.rating)]} ${on ? "" : "hover:shadow-[inset_0_0_0_2px_var(--color-l-ink)]"}`}
            >
              <span className="text-[13px] font-semibold">{MONTHS_SHORT[i]}</span>
              <span className="font-l-display text-[1.35rem] leading-none font-bold tabular-nums">
                {x.rating}
                <span className="sr-only"> of 5</span>
              </span>
            </button>
          );
        })}
      </div>
      <div className="rounded-3xl bg-l-card p-5 sm:p-6" aria-live="polite">
        <p className="text-[13px] font-bold tracking-[0.08em] text-l-muted uppercase">{lens.month === null ? "Our pick" : "Your month"}</p>
        <h3 className="mt-1 font-l-display text-[1.6rem] leading-[1.1] font-bold tracking-[-0.02em]">
          {MONTHS_LONG[shown]} in {name}
        </h3>
        <p className={`mt-1 text-[15px] font-bold ${INK[stepOf(m.rating)]}`}>
          {m.rating} of 5. {MONTH_WORD[m.rating]}.
        </p>
        {m.note && <p className="mt-2 text-[17px]">{m.note}.</p>}
        <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-4">
          <div>
            <dt className="text-[13px] text-l-muted">High and low</dt>
            <dd className="font-l-display font-bold">
              {cToF(m.highC)}° / {cToF(m.lowC)}°F
            </dd>
            <dd className="text-[13px] text-l-muted">
              {m.highC}° / {m.lowC}°C
            </dd>
          </div>
          <div>
            <dt className="text-[13px] text-l-muted">Rain</dt>
            <dd className="font-l-display font-bold">{m.rainDays} days</dd>
          </div>
          <div>
            <dt className="text-[13px] text-l-muted">Crowds</dt>
            <dd className="font-l-display font-bold">{m.crowds} of 5</dd>
          </div>
          <div>
            <dt className="text-[13px] text-l-muted">Prices</dt>
            <dd className="font-l-display font-bold">{m.prices} of 5</dd>
          </div>
        </dl>
        {nearby.length > 0 && (
          <p className="mt-4 flex flex-wrap items-center gap-2 border-t border-l-line pt-4 text-[15px]">
            <span>Better nearby:</span>
            {nearby.map((e) => (
              <button key={e.i} type="button" onClick={() => setMonth(e.i)} className={`rounded-full px-3 py-1.5 text-sm font-bold ${SOFT[stepOf(e.rating)]} hover:shadow-[inset_0_0_0_2px_var(--color-l-ink)]`}>
                {MONTHS_LONG[e.i]} · {e.rating}
              </button>
            ))}
          </p>
        )}
      </div>
    </div>
  );
}

/* ---------- Things to do ---------- */

export interface PlaceLite {
  id: string;
  name: string;
  neighborhood: string;
  tier: "must-see" | "worth-it" | "interest";
  why: string;
  description: string;
  timeNeeded: string;
  priceLevel: number;
  bookAhead?: string;
  kidFriendly: boolean;
  rainyDay: boolean;
  stepFree: boolean;
}

const FILTERS = [
  ["kids", "Good with kids", (p: PlaceLite) => p.kidFriendly],
  ["stepFree", "Step-free", (p: PlaceLite) => p.stepFree],
  ["free", "Free", (p: PlaceLite) => p.priceLevel === 0],
  ["rainy", "Rainy day", (p: PlaceLite) => p.rainyDay],
  ["noBooking", "No booking needed", (p: PlaceLite) => !p.bookAhead],
] as const;
type FilterKey = (typeof FILTERS)[number][0];

const PRESET: Partial<Record<TravelerType, FilterKey[]>> = {
  "young-kids": ["kids"],
  "limited-mobility": ["stepFree"],
  budget: ["free"],
};

const TIERS = [
  ["must-see", "Must-sees"],
  ["worth-it", "Worth it"],
  ["interest", "If it's your thing"],
] as const;

export function PlaceList({ places }: { places: PlaceLite[] }) {
  const { lens } = useLens();
  const [on, setOn] = useState<FilterKey[]>([]);
  const [touched, setTouched] = useState(false);

  useEffect(() => {
    if (!touched) setOn((lens.who && PRESET[lens.who]) || []);
  }, [lens.who, touched]);

  const pass = (p: PlaceLite) => FILTERS.every(([k, , test]) => !on.includes(k) || test(p));
  const shown = places.filter(pass);
  const preset = !touched && lens.who && PRESET[lens.who];

  return (
    <div className="space-y-5">
      <div className="space-y-2">
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Show only">
          {FILTERS.map(([k, label]) => {
            const active = on.includes(k);
            return (
              <button
                key={k}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setTouched(true); // pragma: allowlist secret
                  setOn((prev) => (prev.includes(k) ? prev.filter((x) => x !== k) : [...prev, k]));
                }}
                className={`min-h-10 rounded-full border px-3.5 text-sm font-semibold ${active ? "border-l-ink bg-l-ink text-white" : "border-l-edge bg-l-card hover:border-l-ink"}`}
              >
                {label}
              </button>
            );
          })}
        </div>
        <p className="text-sm text-l-muted" aria-live="polite">
          Showing {shown.length} of {places.length}.{preset ? ` Filtered for ${WHO_PHRASE[lens.who!]}; tap to change.` : ""}
        </p>
      </div>
      {TIERS.map(([tier, label]) => {
        const list = shown.filter((p) => p.tier === tier);
        if (!list.length) return null;
        return (
          <div key={tier} className="space-y-2.5">
            <h3 className={h3}>{label}</h3>
            <ul className="grid gap-2.5 lg:grid-cols-2">
              {list.map((p) => (
                <li key={p.id} className="rounded-3xl bg-l-card p-5">
                  <h4 className="font-l-display text-[1.15rem] leading-tight font-bold">{p.name}</h4>
                  <p className="mt-1 text-[13px] text-l-muted">
                    {p.neighborhood} · {p.timeNeeded} · {p.priceLevel === 0 ? "Free" : "$".repeat(p.priceLevel)}
                  </p>
                  <p className="mt-2.5 text-[15px] font-semibold">{p.why}</p>
                  <p className="mt-1 text-[15px] text-l-muted">{p.description}</p>
                  <p className="mt-3 flex flex-wrap gap-1.5">
                    {p.bookAhead && <Tag tone="warn">Book ahead: {p.bookAhead}</Tag>}
                    {p.kidFriendly && <Tag>Good with kids</Tag>}
                    {p.stepFree && <Tag>Step-free</Tag>}
                    {p.rainyDay && <Tag>Rainy day</Tag>}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        );
      })}
      {shown.length === 0 && <p className="rounded-3xl bg-l-card p-5 text-[15px]">Nothing on our list passes every filter. Turn one off to see more.</p>}
    </div>
  );
}

/* ---------- Where to stay ---------- */

export function Hoods({ hoods }: { hoods: Neighborhood[] }) {
  const { lens } = useLens();
  const match = (h: Neighborhood) => Boolean(lens.who && h.bestFor.includes(lens.who));
  const sorted = [...hoods].sort((a, b) => Number(match(b)) - Number(match(a)));
  return (
    <ul className="grid gap-2.5 lg:grid-cols-2">
      {sorted.map((h) => (
        <li key={h.name} className={`rounded-3xl bg-l-card p-5 ${match(h) ? "shadow-[inset_0_0_0_2px_var(--color-l-r5)]" : ""}`}>
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-l-display text-[1.3rem] leading-tight font-bold tracking-[-0.015em]">{h.name}</h3>
            {match(h) && <Tag tone="match">Your match</Tag>}
            <span className="ml-auto text-sm font-semibold text-l-muted" aria-label={`Price level ${h.priceLevel} of 4`}>
              {"$".repeat(h.priceLevel)}
            </span>
          </div>
          <p className="mt-1.5 text-[15px] text-l-muted">{h.vibe}</p>
          <dl className="mt-3 space-y-1.5 text-[15px]">
            <div className="flex gap-2">
              <dt className="w-12 shrink-0 font-bold text-l-r5">Good</dt>
              <dd>{h.pros}</dd>
            </div>
            <div className="flex gap-2">
              <dt className="w-12 shrink-0 font-bold text-l-r1">Less</dt>
              <dd>{h.cons}</dd>
            </div>
          </dl>
          <p className="mt-3 flex flex-wrap gap-1.5">
            {h.bestFor.map((t) => (
              <Tag key={t} tone={lens.who === t ? "match" : "plain"}>
                {TRAVELER_SHORT[t]}
              </Tag>
            ))}
          </p>
        </li>
      ))}
    </ul>
  );
}

/* ---------- Costs ---------- */

const TIER_LABEL: Record<BudgetTier["tier"], string> = { Budget: "Budget", Mid: "Mid-range", Upscale: "Upscale", Luxury: "Luxury" };
const PARTS = [
  ["stay", "Stay", "bg-l-ink"],
  ["food", "Food", "bg-l-ink/70"],
  ["transport", "Getting around", "bg-l-ink/45"],
  ["activities", "Things to do", "bg-l-ink/25"],
] as const;

export function BudgetPicker({ tiers, currency }: { tiers: BudgetTier[]; currency: string }) {
  const { lens } = useLens();
  const [picked, setPicked] = useState<BudgetTier["tier"] | null>(null);
  const preset: BudgetTier["tier"] = lens.who === "budget" ? "Budget" : lens.who === "luxury" ? "Luxury" : "Mid";
  const tier = tiers.find((t) => t.tier === (picked ?? preset)) ?? tiers[0];
  const total = tierTotal(tier);
  return (
    <div className="rounded-3xl bg-l-card p-5 sm:p-6">
      <div role="radiogroup" aria-label="Budget level" className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
        {tiers.map((t) => {
          const on = t.tier === tier.tier;
          return (
            <button
              key={t.tier}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => setPicked(t.tier)}
              className={`min-h-11 rounded-xl text-[15px] font-semibold ${on ? "bg-l-ink text-white" : "bg-l-bg hover:shadow-[inset_0_0_0_2px_var(--color-l-ink)]"}`}
            >
              {TIER_LABEL[t.tier]}
            </button>
          );
        })}
      </div>
      <div aria-live="polite">
        <p className="mt-5 font-l-display text-[2.75rem] leading-none font-bold tracking-[-0.03em] tabular-nums">
          <Money amount={total} currency={currency} />
        </p>
        <p className="mt-1 text-[15px] text-l-muted">
          a day, per person{!picked && (lens.who === "budget" || lens.who === "luxury") ? `. Picked for ${WHO_PHRASE[lens.who]}.` : "."}
        </p>
        <div className="mt-4 flex h-3 overflow-hidden rounded-full" aria-hidden>
          {PARTS.map(([k, , cls]) => (
            <span key={k} className={cls} style={{ width: `${(tier[k] / total) * 100}%` }} />
          ))}
        </div>
        <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2.5 sm:grid-cols-4">
          {PARTS.map(([k, label, cls]) => (
            <div key={k}>
              <dt className="flex items-center gap-1.5 text-[13px] text-l-muted">
                <span className={`h-2.5 w-2.5 rounded-sm ${cls}`} aria-hidden />
                {label}
              </dt>
              <dd className="font-l-display font-bold tabular-nums">
                <Money amount={tier[k]} currency={currency} />
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}

/* ---------- Reviews ---------- */

export function TravelerReviews({ reviews }: { reviews: TravelerReview[] }) {
  const { lens } = useLens();
  const like = (r: TravelerReview) => Boolean(lens.who && r.travelerType === lens.who);
  const sorted = [...reviews].sort((a, b) => Number(like(b)) - Number(like(a)));
  return (
    <ul className="grid gap-2.5 lg:grid-cols-2">
      {sorted.map((r, i) => (
        <li key={i} className={`rounded-3xl bg-l-card p-5 ${like(r) ? "shadow-[inset_0_0_0_2px_var(--color-l-r5)]" : ""}`}>
          <div className="flex items-start gap-3">
            <span className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl font-l-display text-[1.05rem] font-bold tabular-nums ${STRONG[stepOf(r.scores.overall)]}`}>
              {fmt(r.scores.overall)}
              <span className="sr-only"> of 5</span>
            </span>
            <div className="min-w-0 flex-1">
              <p className="flex flex-wrap items-center gap-2 text-[15px] font-bold">
                {TRAVELER_SHORT[r.travelerType]}, {r.tripDays} days
                {like(r) && <Tag tone="match">Traveling like you</Tag>}
              </p>
              <p className="text-[13px] text-l-muted">
                {r.author} · {reviewMonth(r.month)} · {r.verified ? "Verified trip" : "Not verified"}
              </p>
            </div>
          </div>
          <p className="mt-3 text-[17px] leading-snug">“{r.text}”</p>
          <p className="mt-2 text-sm text-l-muted">{r.wouldReturn ? "Would go back." : "Would not go back."}</p>
        </li>
      ))}
    </ul>
  );
}

/* ---------- Events ---------- */

export function EventList({ events }: { events: AnnualEvent[] }) {
  const { lens } = useLens();
  const mine = lens.month !== null ? events.filter((e) => e.month === lens.month! + 1) : [];
  const rest = events.filter((e) => !mine.includes(e)).sort((a, b) => a.month - b.month);
  const row = (e: AnnualEvent) => {
    const yours = mine.includes(e);
    return (
      <li key={e.name} className={`flex gap-4 rounded-3xl bg-l-card p-5 ${yours ? "shadow-[inset_0_0_0_2px_var(--color-l-r5)]" : ""}`}>
        <span className="w-11 shrink-0 font-l-display text-[1.05rem] font-bold">{MONTHS_SHORT[e.month - 1]}</span>
        <div className="min-w-0">
          <h3 className="flex flex-wrap items-center gap-2 font-l-display text-[1.1rem] leading-tight font-bold">
            {e.name}
            {yours && <Tag tone="match">Your month</Tag>}
          </h3>
          <p className="mt-1 text-[15px] text-l-muted">{e.description}</p>
        </div>
      </li>
    );
  };
  return (
    <div className="space-y-2.5">
      {lens.month !== null && mine.length === 0 && (
        <p className="rounded-3xl bg-l-card p-5 text-[15px]">Nothing on our list falls in {MONTHS_LONG[lens.month]}. The rest of the year, in order:</p>
      )}
      <ul className="space-y-2.5">
        {[...mine, ...rest].map(row)}
      </ul>
    </div>
  );
}

/* ---------- Two places, one lens ---------- */

export interface DuelSide {
  name: string;
  href: string;
  src: FitSource;
  notFor: TravelerType[];
}

export function FitDuel({ a, b }: { a: DuelSide; b: DuelSide }) {
  const { lens } = useLens();
  const fa = computeFit(a.src, lens);
  const fb = computeFit(b.src, lens);
  if (!fa || !fb) {
    return (
      <section aria-label="Compare for your trip" className="rounded-3xl bg-l-card p-5 sm:p-8">
        <p className="text-[13px] font-bold tracking-[0.08em] text-l-muted uppercase">Say it once</p>
        <LensSentence className="mt-2 text-[clamp(1.45rem,6.4vw,2.25rem)]" />
        <p className="mt-3 text-[15px] leading-snug text-l-muted">
          Tell us who&apos;s going and when, and we&apos;ll say which of {a.name} and {b.name} fits your trip better, with the working shown.
        </p>
      </section>
    );
  }
  const gap = Math.round((fa.score - fb.score) * 10) / 10;
  const lead = gap > 0 ? a : gap < 0 ? b : null;
  const forWhom = ` for ${lensPhrase(lens)}`;
  const side = (s: DuelSide, f: NonNullable<typeof fa>, leads: boolean) => (
    <div className={`min-w-0 rounded-3xl p-4 sm:p-6 ${SOFT[stepOf(f.score)]} ${leads ? "shadow-[inset_0_0_0_2px_var(--color-l-ink)]" : ""}`}>
      <h2 className="font-l-display text-[1.5rem] leading-none font-bold tracking-[-0.025em] sm:text-[2.25rem]">
        <Link href={s.href} className="underline decoration-2 underline-offset-4">
          {s.name}
        </Link>
      </h2>
      <p className={`mt-3 inline-flex h-14 min-w-14 items-center justify-center rounded-2xl px-2 font-l-display text-[1.75rem] font-bold tabular-nums sm:h-20 sm:min-w-20 sm:text-[2.5rem] ${STRONG[stepOf(f.score)]}`}>
        {fmt(f.score)}
        <span className="sr-only"> of 5</span>
      </p>
      <p className="mt-2 text-[15px] leading-snug font-bold">{fitWord(f.score)}</p>
      <ul className="mt-3 space-y-1 text-[13px] leading-snug">
        {f.parts.map((p) => (
          <li key={p.label} className="flex justify-between gap-2">
            <span className="min-w-0">{p.label.split(":")[0]}</span>
            <span className="font-bold tabular-nums">{fmt(p.value)}</span>
          </li>
        ))}
      </ul>
      {lens.who && s.notFor.includes(lens.who) && <p className="mt-3 text-[13px] font-semibold">Not the best match for {WHO_PLURAL[lens.who]}.</p>}
    </div>
  );
  return (
    <section aria-label="How each fits your trip" className="space-y-3">
      <p className="font-l-display text-[1.6rem] leading-[1.1] font-bold tracking-[-0.02em] text-balance sm:text-[2.25rem]" aria-live="polite">
        {lead ? `${lead.name} is the better fit${forWhom}, by ${fmt(Math.abs(gap))}.` : `It's a tie${forWhom}. Both score ${fmt(fa.score)}.`}
      </p>
      <div className="grid grid-cols-2 gap-2 sm:gap-3">
        {side(a, fa, lead === a)}
        {side(b, fb, lead === b)}
      </div>
      <p className="text-[13px] text-l-muted">
        Each fit is the plain average of the scores listed under it. Sample scores, not yet fact checked.
      </p>
    </section>
  );
}
