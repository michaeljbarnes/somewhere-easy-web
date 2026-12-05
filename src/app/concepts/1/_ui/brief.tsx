"use client";

import Link from "next/link";
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import type { BudgetTier, Neighborhood, TravelerType } from "@/lib/types";
import { Money } from "@/components/Money";
import { MONTHS_LONG, MONTHS_SHORT, tierTotal, TRAVELER_SHORT } from "../../_shared/data";
import { DECISIONS, type DecisionKey } from "./decisions";
import { Arrow, Check, Label, Mark, Ticks } from "./kit";

// The brief: what the traveler has decided so far, per destination. It lives in
// localStorage, fills in as they read, and is what the planner chat opens with.

export interface Brief {
  go?: boolean;
  month?: number;
  days?: number;
  base?: string;
  tier?: BudgetTier["tier"];
}

interface Store {
  briefs: Record<string, Brief>;
  names: Record<string, string>;
  last?: string;
}

const KEY = "se_c1_briefs";
const EMPTY: Store = { briefs: {}, names: {} };

const Ctx = createContext<{ store: Store; update: (slug: string, name: string, patch: Brief) => void }>({
  store: EMPTY,
  update: () => {},
});

export function BriefProvider({ children }: { children: ReactNode }) {
  const [store, setStore] = useState<Store>(EMPTY);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setStore({ ...EMPTY, ...(JSON.parse(raw) as Store) });
    } catch {}
  }, []);

  const update = useCallback((slug: string, name: string, patch: Brief) => {
    setStore((prev) => {
      const next: Store = {
        briefs: { ...prev.briefs, [slug]: { ...prev.briefs[slug], ...patch } },
        names: { ...prev.names, [slug]: name },
        last: slug,
      };
      try {
        localStorage.setItem(KEY, JSON.stringify(next));
      } catch {}
      return next;
    });
  }, []);

  return <Ctx.Provider value={{ store, update }}>{children}</Ctx.Provider>;
}

export function useBrief(slug: string, name: string) {
  const { store, update } = useContext(Ctx);
  const brief = store.briefs[slug] ?? {};
  const set = useCallback((patch: Brief) => update(slug, name, patch), [name, slug, update]);
  return { brief, set };
}

export function useLastBrief() {
  const { store } = useContext(Ctx);
  if (!store.last) return null;
  return { slug: store.last, name: store.names[store.last] ?? store.last, brief: store.briefs[store.last] ?? {} };
}

export function briefValue(key: DecisionKey, b: Brief): string | null {
  switch (key) {
    case "go":
      return b.go ? "Yes" : null;
    case "month":
      return b.month !== undefined ? MONTHS_LONG[b.month] : null;
    case "days":
      return b.days !== undefined ? `${b.days} days` : null;
    case "base":
      return b.base ?? null;
    case "tier":
      return b.tier ?? null;
  }
}

export const decidedCount = (b: Brief) => DECISIONS.filter((x) => briefValue(x.key, b) !== null).length;

/** The brief as one plain request, shown in the composer so the traveler sees exactly what is sent. */
export function briefRequest(name: string, b: Brief): string {
  if (decidedCount(b) === 0) return "";
  const parts = [`Plan ${b.days !== undefined ? `${b.days} days in` : "a trip to"} ${name}`];
  if (b.month !== undefined) parts.push(`in ${MONTHS_LONG[b.month]}`);
  let s = parts.join(" ");
  if (b.base) s += `, staying in ${b.base}`;
  if (b.tier) s += `, on a ${b.tier.toLowerCase()} budget`;
  const open = DECISIONS.filter((x) => x.key !== "go" && briefValue(x.key, b) === null).map((x) => x.asks.replace("?", "").toLowerCase());
  return `${s}.${open.length ? ` I haven't decided: ${open.join(", ")}.` : ""}`;
}

/** The same brief as background for any other question. */
export function briefContext(name: string, b: Brief): string | undefined {
  const bits = DECISIONS.flatMap((x) => {
    const v = briefValue(x.key, b);
    return v && x.key !== "go" ? [`${x.short.toLowerCase()}: ${v}`] : [];
  });
  return bits.length ? `My brief for ${name} so far: ${bits.join("; ")}.` : undefined;
}

function Dots({ brief }: { brief: Brief }) {
  return (
    <span className="inline-flex gap-1" aria-hidden>
      {DECISIONS.map((x) => (
        <span key={x.key} className={`size-2 rounded-full border border-b-ink ${briefValue(x.key, brief) !== null ? "bg-b-ink" : ""}`} />
      ))}
    </span>
  );
}

/** Header link to the brief in progress. */
export function BriefButton({ startHref, chatBase }: { startHref: string; chatBase: string }) {
  const last = useLastBrief();
  if (!last) {
    return (
      <Link href={startHref} className="rounded-full border border-b-ink px-3.5 py-1.5 text-sm font-medium hover:bg-b-ink hover:text-b-paper">
        Start a brief
      </Link>
    );
  }
  const n = decidedCount(last.brief);
  return (
    <Link
      href={`${chatBase}/${last.slug}`}
      className="inline-flex items-center gap-2 rounded-full border border-b-ink px-3.5 py-1.5 text-sm font-medium hover:bg-b-ink hover:text-b-paper"
    >
      <span>{last.name} brief</span>
      <span className="font-b-mono text-xs tabular-nums">{n}/5</span>
    </Link>
  );
}

/** The five decisions as steps. A decided step carries a check. Fits 320 px without scrolling. */
export function Stepper({ slug, name, hrefs, active }: { slug: string; name: string; hrefs: Record<DecisionKey, string>; active?: DecisionKey }) {
  const { brief } = useBrief(slug, name);
  return (
    <nav aria-label={`${name}: the five decisions`}>
      <ol className="grid grid-cols-5 overflow-hidden rounded-md border border-b-ink">
        {DECISIONS.map((x, i) => {
          const on = x.key === active;
          const done = briefValue(x.key, brief) !== null;
          return (
            <li key={x.key} className={i ? "border-l border-b-ink" : ""}>
              <Link
                href={hrefs[x.key]}
                aria-current={on ? "page" : undefined}
                className={`flex h-full flex-col gap-0.5 px-2 py-1.5 sm:px-3 sm:py-2 ${on ? "bg-b-ink text-b-paper" : "hover:bg-b-pen-soft"}`}
              >
                <span className="flex items-center justify-between font-b-mono text-[10px]">
                  <span className={on ? "text-b-line" : "text-b-muted"}>{x.n}</span>
                  {done && <Check className={on ? "text-b-mark" : "text-b-pen"} />}
                </span>
                <span className="text-[13px] leading-tight font-medium sm:text-sm">
                  <span className="sm:hidden">{x.short}</span>
                  <span className="sr-only sm:not-sr-only">{x.asks}</span>
                  {done && <span className="sr-only"> Decided.</span>}
                </span>
              </Link>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/** The five rows of a brief. Each row goes back to the page that decides it. */
export function BriefRows({ slug, name, hrefs }: { slug: string; name: string; hrefs: Record<DecisionKey, string> }) {
  const { brief } = useBrief(slug, name);
  return (
    <ol className="divide-y divide-b-line border-y border-b-line">
      {DECISIONS.map((x) => {
        const v = briefValue(x.key, brief);
        return (
          <li key={x.key}>
            <Link href={hrefs[x.key]} className="group flex items-baseline gap-3 py-2.5 hover:bg-b-pen-soft/60">
              <span className="font-b-mono text-[11px] text-b-muted">{x.n}</span>
              <span className="text-sm">{x.asks}</span>
              <span className="ml-auto text-right text-sm">
                {v ? (
                  <Mark>{v}</Mark>
                ) : (
                  <span className="text-b-pen underline decoration-1 underline-offset-[3px] group-hover:decoration-2">Decide</span>
                )}
              </span>
            </Link>
          </li>
        );
      })}
    </ol>
  );
}

/** Desktop: the brief stays beside the guide. */
export function BriefRail({ slug, name, hrefs, chatHref }: { slug: string; name: string; hrefs: Record<DecisionKey, string>; chatHref: string }) {
  const { brief } = useBrief(slug, name);
  const n = decidedCount(brief);
  return (
    <aside aria-label={`Your ${name} brief`} className="hidden lg:block">
      <div className="sticky top-6 rounded-lg border border-b-ink bg-b-card p-5">
        <div className="flex items-baseline justify-between">
          <Label>Your brief</Label>
          <span className="font-b-mono text-[11px] text-b-muted tabular-nums">{n} of 5</span>
        </div>
        <p className="mt-1 mb-4 font-b-display text-[2rem] leading-none italic">{name}</p>
        <BriefRows slug={slug} name={name} hrefs={hrefs} />
        <Link
          href={chatHref}
          className="mt-5 flex items-center justify-center gap-2 rounded-full bg-b-pen px-5 py-3 text-[15px] font-medium text-white hover:bg-b-ink"
        >
          {n ? "Hand it to the planner" : "Ask the planner"} <Arrow />
        </Link>
        <p className="mt-2.5 text-center text-xs text-b-muted">Your first conversation is free.</p>
      </div>
    </aside>
  );
}

/** Phones: the brief rides along the bottom edge and leads to the planner. */
export function BriefBar({ slug, name, chatHref }: { slug: string; name: string; chatHref: string }) {
  const { brief } = useBrief(slug, name);
  const n = decidedCount(brief);
  return (
    <div className="fixed inset-x-0 bottom-0 z-20 border-t border-b-ink bg-b-paper pb-[env(safe-area-inset-bottom)] lg:hidden">
      <Link href={chatHref} className="flex items-center justify-between gap-3 px-4 py-2.5">
        <span className="min-w-0">
          <span className="block font-b-mono text-[10px] tracking-[0.14em] text-b-muted uppercase">Your {name} brief</span>
          <span className="mt-0.5 flex items-center gap-2 text-sm">
            <Dots brief={brief} />
            <span>{n} of 5 decided</span>
          </span>
        </span>
        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-b-pen px-4 py-2 text-sm font-medium text-white">
          {n ? "Plan it" : "Ask the planner"} <Arrow />
        </span>
      </Link>
    </div>
  );
}

function Call({ question, status, children }: { question: string; status: ReactNode; children: ReactNode }) {
  return (
    <div className="rounded-lg border border-b-ink bg-b-card p-4 sm:p-6">
      <Label>Your call</Label>
      <p className="mt-1 font-b-display text-[1.6rem] leading-tight">{question}</p>
      <div className="mt-4">{children}</div>
      <p aria-live="polite" className="mt-4 flex min-h-5 items-center gap-1.5 text-sm text-b-muted">
        {status}
      </p>
    </div>
  );
}

const saved = (text: string) => (
  <>
    <Check className="text-b-pen" /> In your brief: {text}
  </>
);

const chip = (on: boolean) =>
  `rounded-md border px-3 py-2 text-left text-sm transition-colors ${
    on ? "border-b-ink bg-b-mark font-medium text-b-ink" : "border-b-edge bg-b-paper hover:border-b-ink"
  }`;

export function GoChooser({ slug, name, compareHref, nextHref }: { slug: string; name: string; compareHref: string; nextHref: string }) {
  const { brief, set } = useBrief(slug, name);
  return (
    <Call question={`Is ${name} on your list?`} status={brief.go ? saved(`${name}. Next, pick a month.`) : "Nothing is saved until you choose."}>
      <div className="flex flex-wrap gap-2">
        <button type="button" aria-pressed={Boolean(brief.go)} onClick={() => set({ go: !brief.go })} className={chip(Boolean(brief.go))}>
          Yes, start my brief
        </button>
        <Link href={compareHref} className={chip(false)}>
          Not sure. Compare it first
        </Link>
        {brief.go && (
          <Link href={nextHref} className="inline-flex items-center gap-1.5 rounded-md px-3 py-2 text-sm font-medium text-b-pen underline underline-offset-[3px]">
            Decide when <Arrow />
          </Link>
        )}
      </div>
    </Call>
  );
}

export function MonthChooser({ slug, name, months, picks }: { slug: string; name: string; months: { rating: number }[]; picks: number[] }) {
  const { brief, set } = useBrief(slug, name);
  return (
    <Call
      question="When will you go?"
      status={brief.month !== undefined ? saved(`${MONTHS_LONG[brief.month]}.`) : "A dot marks the months we'd pick. Choose yours."}
    >
      <ul className="grid grid-cols-4 gap-1.5 sm:grid-cols-6">
        {months.map((m, i) => {
          const on = brief.month === i;
          return (
            <li key={i}>
              <button
                type="button"
                aria-pressed={on}
                onClick={() => set({ month: on ? undefined : i })}
                className={`${chip(on)} flex w-full flex-col gap-1.5 px-2`}
              >
                <span className="flex items-center justify-between gap-1">
                  {MONTHS_SHORT[i]}
                  {picks.includes(i) && (
                    <>
                      <span className="sr-only">, our pick</span>
                      <span aria-hidden className="size-1.5 rounded-full bg-b-pen" />
                    </>
                  )}
                </span>
                <Ticks value={m.rating} label={`rated ${m.rating} of 5`} />
              </button>
            </li>
          );
        })}
      </ul>
    </Call>
  );
}

export function DaysChooser({ slug, name, options, range }: { slug: string; name: string; options: number[]; range: [number, number] }) {
  const { brief, set } = useBrief(slug, name);
  return (
    <Call question="How many days will you give it?" status={brief.days !== undefined ? saved(`${brief.days} days.`) : "A dot marks what we'd plan for."}>
      <ul className="flex flex-wrap gap-1.5">
        {options.map((n) => {
          const on = brief.days === n;
          const pick = n >= range[0] && n <= range[1];
          return (
            <li key={n}>
              <button
                type="button"
                aria-pressed={on}
                aria-label={`${n} days${pick ? ", our pick" : ""}`}
                onClick={() => set({ days: on ? undefined : n })}
                className={`${chip(on)} inline-flex items-center gap-2`}
              >
                {n} days
                {pick && <span aria-hidden className="size-1.5 rounded-full bg-b-pen" />}
              </button>
            </li>
          );
        })}
      </ul>
    </Call>
  );
}

export function StayChooser({
  slug,
  name,
  hoods,
  symbol,
  pick,
}: {
  slug: string;
  name: string;
  hoods: Neighborhood[];
  symbol: string;
  pick: string;
}) {
  const { brief, set } = useBrief(slug, name);
  return (
    <Call question="Where will you base yourself?" status={brief.base ? saved(`${brief.base}.`) : "Each one is a fair choice. Pick the trade-off you can live with."}>
      <ul className="grid gap-3 md:grid-cols-2">
        {hoods.map((h) => {
          const on = brief.base === h.name;
          return (
            <li key={h.name} className={`flex flex-col rounded-md border p-4 ${on ? "border-b-ink bg-b-mark/40" : "border-b-line bg-b-paper"}`}>
              <div className="flex items-baseline justify-between gap-3">
                <h3 className="font-b-display text-[1.4rem] leading-tight font-medium">{h.name}</h3>
                <span className="shrink-0 font-b-mono text-xs text-b-muted" aria-label={`Price level ${h.priceLevel} of 4`}>
                  {symbol.repeat(h.priceLevel)}
                </span>
              </div>
              {h.name === pick && <p className="mt-1 font-b-mono text-[11px] tracking-[0.12em] text-b-pen uppercase">Our pick for a first visit</p>}
              <p className="mt-1.5 text-[15px]">{h.vibe}</p>
              <dl className="mt-3 space-y-1.5 text-sm">
                <div className="flex gap-2">
                  <dt className="w-[5.5rem] shrink-0 text-b-muted">Good</dt>
                  <dd>{h.pros}</dd>
                </div>
                <div className="flex gap-2">
                  <dt className="w-[5.5rem] shrink-0 text-b-muted">Trade-off</dt>
                  <dd>{h.cons}</dd>
                </div>
                <div className="flex gap-2">
                  <dt className="w-[5.5rem] shrink-0 text-b-muted">Suits</dt>
                  <dd>{h.bestFor.map((t: TravelerType) => TRAVELER_SHORT[t]).join(", ")}</dd>
                </div>
              </dl>
              <button
                type="button"
                aria-pressed={on}
                onClick={() => set({ base: on ? undefined : h.name })}
                className={`mt-4 self-start rounded-full border border-b-ink px-4 py-1.5 text-sm font-medium ${
                  on ? "bg-b-ink text-b-paper" : "hover:bg-b-ink hover:text-b-paper"
                }`}
              >
                {on ? (
                  <span className="inline-flex items-center gap-1.5">
                    <Check /> Staying here
                  </span>
                ) : (
                  <>Stay in {h.name}</>
                )}
              </button>
            </li>
          );
        })}
      </ul>
    </Call>
  );
}

export function TierChooser({ slug, name, tiers, currency }: { slug: string; name: string; tiers: BudgetTier[]; currency: string }) {
  const { brief, set } = useBrief(slug, name);
  const chosen = tiers.find((t) => t.tier === brief.tier);
  return (
    <Call
      question="What kind of trip is this?"
      status={
        chosen ? (
          <span>
            <Check className="mr-1.5 text-b-pen" />
            In your brief: {chosen.tier}.
            {brief.days !== undefined && (
              <>
                {" "}
                {brief.days} days comes to about{" "}
                <strong className="font-medium text-b-ink">
                  <Money amount={tierTotal(chosen) * brief.days} currency={currency} />
                </strong>{" "}
                a person, before flights.
              </>
            )}
          </span>
        ) : (
          "Per person, per day, sharing a double room."
        )
      }
    >
      <ul className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
        {tiers.map((t) => {
          const on = brief.tier === t.tier;
          return (
            <li key={t.tier}>
              <button type="button" aria-pressed={on} onClick={() => set({ tier: on ? undefined : t.tier })} className={`${chip(on)} flex w-full flex-col`}>
                <span className="flex items-center justify-between gap-1">
                  {t.tier}
                  {t.tier === "Mid" && <span aria-hidden className="size-1.5 rounded-full bg-b-pen" />}
                </span>
                <span className="font-b-display text-xl tabular-nums">
                  <Money amount={tierTotal(t)} currency={currency} />
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </Call>
  );
}
