"use client";

import Link from "next/link";
import { TRAVELER_TYPE_LABELS, type TravelerType } from "@/lib/types";
import { MONTH_NAMES } from "@/lib/content";
import { CURRENCIES } from "@/lib/currency";
import { HOME_AIRPORTS } from "@/lib/geo";
import { usePrefs } from "@/components/Prefs";
import { useC2Brief } from "./C2BriefContext";
import { conceptComparePath, conceptSignupPath } from "../shared";
import { C2PlannerDrawer } from "./C2PlannerDrawer";

const FEATURED_PROFILES: { id: TravelerType; short: string }[] = [
  { id: "first-trip-abroad", short: "First trip abroad" },
  { id: "couple", short: "Couple" },
  { id: "young-kids", short: "Young kids" },
  { id: "limited-mobility", short: "Limited mobility" },
  { id: "solo", short: "Solo" },
  { id: "friends", short: "Friends" },
  { id: "teens", short: "Teens" },
  { id: "budget", short: "Budget" },
  { id: "luxury", short: "Luxury" },
];

export function C2LensBar({ localCurrency, compact = false }: { localCurrency?: string; compact?: boolean }) {
  const { traveler, setTraveler, month, setMonth } = useC2Brief();
  const { airport, setAirport, currency, setCurrency } = usePrefs();

  return (
    <section
      aria-label="Set your trip brief filters"
      className="rounded-2xl border border-[var(--c2-border)] bg-[var(--c2-surface)] p-4 shadow-xs"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="inline-block h-2 w-2 rounded-full bg-[var(--c2-accent)]" aria-hidden />
          <span className="text-xs font-semibold uppercase tracking-wider text-[var(--c2-accent-ink)]">
            Your trip profile
          </span>
          <span className="text-xs text-[var(--c2-muted)]">
            {TRAVELER_TYPE_LABELS[traveler]} · {month !== null ? MONTH_NAMES[month] : "Any month"}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          {compact && (
            <label className="inline-flex items-center gap-1.5 text-[var(--c2-muted)]">
              <span>Month</span>
              <select
                aria-label="Target travel month"
                value={month === null ? "any" : String(month)}
                onChange={(e) => setMonth(e.target.value === "any" ? null : Number(e.target.value))}
                className="rounded-lg border border-[var(--c2-border)] bg-[var(--c2-bg)] px-2 py-1 text-xs font-medium text-[var(--c2-ink)]"
              >
                <option value="any">Any month</option>
                {MONTH_NAMES.map((m, i) => (
                  <option key={m} value={i}>
                    {m}
                  </option>
                ))}
              </select>
            </label>
          )}
          <label className="inline-flex items-center gap-1.5 text-[var(--c2-muted)]">
            <span>From</span>
            <select
              aria-label="Your home airport"
              value={airport}
              onChange={(e) => setAirport(e.target.value)}
              className="rounded-lg border border-[var(--c2-border)] bg-[var(--c2-bg)] px-2 py-1 text-xs font-medium text-[var(--c2-ink)]"
            >
              {HOME_AIRPORTS.map((a) => (
                <option key={a.code} value={a.code}>
                  {a.code} ({a.city})
                </option>
              ))}
            </select>
          </label>
          <label className="inline-flex items-center gap-1.5 text-[var(--c2-muted)]">
            <span>Currency</span>
            <select
              aria-label="Display currency"
              value={currency ?? ""}
              onChange={(e) => setCurrency(e.target.value || null)}
              className="rounded-lg border border-[var(--c2-border)] bg-[var(--c2-bg)] px-2 py-1 text-xs font-medium text-[var(--c2-ink)]"
            >
              <option value="">{localCurrency ? `Local (${localCurrency})` : "Local"}</option>
              {CURRENCIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      {/* Traveler profile pills */}
      <div className="mt-3 space-y-2.5">
        <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label="Who is traveling">
          {FEATURED_PROFILES.map((p) => {
            const on = traveler === p.id;
            return (
              <button
                key={p.id}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => setTraveler(p.id)}
                className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                  on
                    ? "bg-[var(--c2-accent)] text-white"
                    : "border border-[var(--c2-border)] bg-[var(--c2-bg)] text-[var(--c2-ink)] hover:border-[var(--c2-accent)]"
                }`}
              >
                {p.short}
              </button>
            );
          })}
        </div>

        {/* Full 12-month strip on Home & Compare */}
        {!compact && (
          <div className="flex flex-wrap items-center gap-1" role="radiogroup" aria-label="Target travel month">
            <button
              type="button"
              role="radio"
              aria-checked={month === null}
              onClick={() => setMonth(null)}
              className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
                month === null
                  ? "bg-[var(--c2-ink)] text-white"
                  : "bg-[var(--c2-well)] text-[var(--c2-muted)] hover:text-[var(--c2-ink)]"
              }`}
            >
              Any month
            </button>
            {MONTH_NAMES.map((m, i) => {
              const on = month === i;
              return (
                <button
                  key={m}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  onClick={() => setMonth(i)}
                  className={`rounded-lg px-2 py-1 text-xs font-medium transition-colors ${
                    on
                      ? "bg-[var(--c2-ink)] text-white"
                      : "bg-[var(--c2-well)] text-[var(--c2-muted)] hover:text-[var(--c2-ink)]"
                  }`}
                >
                  {m}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

export function C2Shell({ children }: { children: React.ReactNode }) {
  const { pins, openDrawer } = useC2Brief();

  return (
    <div className="concept-2">
      <a href="#c2-main" className="concept-skip">
        Skip to content
      </a>

      {/* Sample bar + concept switcher */}
      <div className="border-b border-[var(--c2-border)] bg-[var(--c2-well)] text-xs text-[var(--c2-muted)]">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-1.5 sm:px-6">
          <p className="min-w-0">
            <strong className="font-semibold text-[var(--c2-ink)]">Sample data</strong> · Placeholder prices, reviews &amp;
            schedules pending fact check.
          </p>
          <div className="c2-mono flex shrink-0 items-center gap-2 text-[11px]">
            <Link href="/concepts" className="underline hover:text-[var(--c2-ink)]">
              All concepts
            </Link>
            <span aria-hidden>·</span>
            <Link href="/concepts/1" className="hover:text-[var(--c2-ink)]">
              01
            </Link>
            <span className="font-semibold text-[var(--c2-accent)]">02</span>
            <Link href="/concepts/3" className="hover:text-[var(--c2-ink)]">
              03
            </Link>
          </div>
        </div>
      </div>

      {/* Crisp product header */}
      <header className="sticky top-0 z-20 border-b border-[var(--c2-border)] bg-[var(--c2-surface)]/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-3 sm:px-6">
          <Link href="/concepts/2" className="flex items-center gap-2.5 no-underline">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[var(--c2-accent)] text-sm font-bold text-white">
              SE
            </span>
            <span className="min-w-0 leading-tight">
              <span className="block text-sm font-semibold text-[var(--c2-ink)] sm:text-base">Somewhere Easy</span>
              <span className="hidden text-[11px] text-[var(--c2-muted)] min-[380px]:block">The Trip Brief</span>
            </span>
          </Link>

          <nav aria-label="Primary navigation" className="flex items-center gap-2 text-xs font-medium sm:gap-4 sm:text-sm">
            <Link href="/concepts/2/guides/europe/italy" className="text-[var(--c2-muted)] hover:text-[var(--c2-ink)]">
              Italy
            </Link>
            <Link
              href="/concepts/2/guides/europe/italy/rome"
              className="text-[var(--c2-muted)] hover:text-[var(--c2-ink)]"
            >
              Rome
            </Link>
            <Link
              href={conceptComparePath(2, "rome", "london")}
              className="hidden text-[var(--c2-muted)] hover:text-[var(--c2-ink)] min-[420px]:inline"
            >
              Compare
            </Link>
            <button
              type="button"
              onClick={() => openDrawer()}
              className="inline-flex items-center gap-1.5 rounded-full bg-[var(--c2-accent-soft)] px-3 py-1.5 text-xs font-semibold text-[var(--c2-accent-ink)] hover:bg-[var(--c2-accent)] hover:text-white"
            >
              <span>Brief</span>
              {pins.length > 0 && (
                <span className="rounded-full bg-[var(--c2-accent)] px-1.5 py-0.2 text-[10px] text-white">
                  {pins.length}
                </span>
              )}
            </button>
            <Link
              href={conceptSignupPath(2)}
              className="hidden rounded-full bg-[var(--c2-ink)] px-3 py-1.5 text-xs font-medium text-white hover:bg-[var(--c2-accent)] sm:inline-block"
            >
              Free account
            </Link>
          </nav>
        </div>
      </header>

      <main id="c2-main" className="mx-auto max-w-6xl px-4 pt-6 pb-28 sm:px-6">
        {children}
      </main>

      <footer className="border-t border-[var(--c2-border)] bg-[var(--c2-surface)]">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-8 text-xs text-[var(--c2-muted)] sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>
            Somewhere Easy trims each guide to your trip profile and passes your brief straight to the planner so
            planning and booking take far less work. Verify official entry rules before flying.
          </p>
          <p>Some trips are sold by Riva, our sister travel agency — always disclosed when quoted.</p>
        </div>
      </footer>

      <C2PlannerDrawer />
    </div>
  );
}
