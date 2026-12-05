import Link from "next/link";
import type { Destination, Place, TabKey } from "@/lib/types";
import { RATING_LABELS, TRAVELER_TYPE_LABELS } from "@/lib/types";
import { getDestination, MONTH_LONG, MONTH_NAMES, placeById, placesFor } from "@/lib/content";
import type { RatingSummary } from "@/lib/ratings";
import { comparablePlaces } from "@/lib/compare";
import { Money } from "@/components/Money";
import { conceptComparePath, conceptGuidePath, conceptSignupPath, cToF, currencySym, easeItems } from "../shared";
import { C1ClimateStrip, C1Pips } from "./C1Visuals";

function SectionRule({ index, title, children }: { index: string; title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-4 border-t border-[var(--c1-rule-strong)] pt-5">
      <div className="flex items-baseline gap-2.5">
        <span className="c1-mono text-xs text-[var(--c1-accent)]">{index}</span>
        <h2 className="c1-serif text-2xl font-medium text-[var(--c1-ink)]">{title}</h2>
      </div>
      {children}
    </section>
  );
}

function AdvisoryNotice({ d, full = false }: { d: Destination; full?: boolean }) {
  if (!d.advisory) return null;
  const serious = d.advisory.level >= 3;
  return (
    <div
      className={`border-l-2 p-4 text-sm ${
        serious
          ? "border-[var(--c1-alert)] bg-[var(--c1-alert-soft)]"
          : "border-[var(--c1-teal)] bg-[var(--c1-teal-soft)]/70"
      }`}
    >
      <div className="flex flex-wrap items-baseline gap-2">
        <span className={`c1-mono text-xs font-semibold uppercase tracking-wider ${serious ? "text-[var(--c1-alert)]" : "text-[var(--c1-teal-ink)]"}`}>
          US Travel Advisory · Level {d.advisory.level}
        </span>
        <span className="text-[var(--c1-ink)]">{d.advisory.summary}</span>
      </div>
      {full && (
        <p className="mt-2 text-xs leading-relaxed text-[var(--c1-muted)]">
          Levels run from 1 (normal precautions) to 4 (do not travel). Many major European destinations sit at Level 2.{" "}
          <a href={d.advisory.url} target="_blank" rel="noreferrer" className="font-medium text-[var(--c1-teal-ink)] underline">
            Official State Department briefing
          </a>{" "}
          · checked {d.advisory.asOf}
        </p>
      )}
    </div>
  );
}

function PlaceDossier({ p, sym }: { p: Place; sym: string }) {
  return (
    <article className="flex flex-col justify-between gap-2.5 border border-[var(--c1-rule)] bg-[var(--c1-surface)] p-4">
      <div className="space-y-1.5">
        <div className="flex items-start justify-between gap-2">
          <h3 className="c1-serif text-lg font-medium leading-snug text-[var(--c1-ink)]">{p.name}</h3>
          <span className="c1-mono shrink-0 text-xs text-[var(--c1-muted)]">
            {p.priceLevel === 0 ? "Free" : sym.repeat(p.priceLevel)}
          </span>
        </div>
        <div className="c1-mono text-[11px] uppercase tracking-wider text-[var(--c1-muted)]">
          {p.neighborhood} · {p.timeNeeded}
        </div>
        <p className="text-sm leading-relaxed text-[var(--c1-ink)]">{p.description}</p>
        <p className="text-xs italic text-[var(--c1-muted)]">{p.why}</p>
      </div>
      <div className="flex flex-wrap gap-1.5 border-t border-[var(--c1-rule)] pt-2.5 text-[11px]">
        {p.bookAhead && (
          <span className="c1-mono bg-[var(--c1-accent-soft)] px-2 py-0.5 font-medium text-[var(--c1-accent-ink)]">
            Book ahead: {p.bookAhead}
          </span>
        )}
        {p.kidFriendly && <span className="bg-[var(--c1-well)] px-2 py-0.5 text-[var(--c1-ink)]">Kids</span>}
        {p.rainyDay && <span className="bg-[var(--c1-well)] px-2 py-0.5 text-[var(--c1-ink)]">Rainy day</span>}
        {p.stepFree && <span className="bg-[var(--c1-teal-soft)] px-2 py-0.5 text-[var(--c1-teal-ink)]">Step-free</span>}
      </div>
    </article>
  );
}

function Overview({ d }: { d: Destination }) {
  const mustSees = placesFor(d.slug).filter((p) => p.tier === "must-see").slice(0, 6);
  const sym = currencySym(d.currency);
  const items = easeItems(d);
  const others = comparablePlaces()
    .filter((x) => x.slug !== d.slug)
    .slice(0, 4);

  return (
    <div className="space-y-9">
      {d.advisory && d.advisory.level >= 3 && <AdvisoryNotice d={d} full />}

      {/* 01 Case for going + Who it fits */}
      <SectionRule index="01" title={`The case for ${d.name}`}>
        <div className="grid gap-5 md:grid-cols-5">
          <div className="space-y-3 md:col-span-3">
            <ul className="divide-y divide-[var(--c1-rule)] border-y border-[var(--c1-rule)] bg-[var(--c1-surface)]">
              {d.whyGo.map((w, i) => (
                <li key={w} className="flex gap-3 p-3.5 text-sm leading-relaxed">
                  <span className="c1-mono shrink-0 text-xs text-[var(--c1-accent)]">0{i + 1}</span>
                  <span>{w}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-4 border border-[var(--c1-rule)] bg-[var(--c1-surface)] p-4 md:col-span-2">
            <div>
              <h3 className="c1-mono text-[11px] font-medium uppercase tracking-wider text-[var(--c1-teal-ink)]">
                Works effortlessly for
              </h3>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {d.goodFor.map((t) => (
                  <span key={t} className="bg-[var(--c1-teal-soft)] px-2.5 py-0.5 text-xs text-[var(--c1-teal-ink)]">
                    {TRAVELER_TYPE_LABELS[t]}
                  </span>
                ))}
              </div>
            </div>
            {d.notFor.length > 0 && (
              <div className="border-t border-[var(--c1-rule)] pt-3">
                <h3 className="c1-mono text-[11px] font-medium uppercase tracking-wider text-[var(--c1-accent-ink)]">
                  Takes extra care for
                </h3>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {d.notFor.map((t) => (
                    <span key={t} className="bg-[var(--c1-accent-soft)] px-2.5 py-0.5 text-xs text-[var(--c1-accent-ink)]">
                      {TRAVELER_TYPE_LABELS[t]}
                    </span>
                  ))}
                </div>
                {d.notForNote && <p className="mt-2 text-xs leading-relaxed text-[var(--c1-muted)]">{d.notForNote}</p>}
              </div>
            )}
          </div>
        </div>
      </SectionRule>

      {/* 02 Ease Ledger */}
      {items.length > 0 && (
        <SectionRule index="02" title="Ease ledger">
          <div className="divide-y divide-[var(--c1-rule)] border border-[var(--c1-rule)] bg-[var(--c1-surface)]">
            {items.map((item) => (
              <div key={item.key} className="grid gap-1.5 p-3.5 sm:grid-cols-[150px_96px_1fr] sm:items-center sm:gap-4">
                <div className="text-sm font-semibold text-[var(--c1-ink)]">{item.label}</div>
                <div className="flex items-center gap-2">
                  <C1Pips value={item.score} tone={item.score <= 2 ? "accent" : "teal"} />
                  <span className="c1-mono text-xs text-[var(--c1-muted)]">{item.score}/5</span>
                </div>
                <p className="text-sm text-[var(--c1-muted)]">{item.note}</p>
              </div>
            ))}
          </div>
        </SectionRule>
      )}

      {/* 03 Core Sights */}
      {mustSees.length > 0 && (
        <SectionRule index="03" title="Essential sights & booking rules">
          <div className="grid gap-3 sm:grid-cols-2">
            {mustSees.map((p) => (
              <PlaceDossier key={p.id} p={p} sym={sym} />
            ))}
          </div>
          <div className="pt-1">
            <Link
              href={conceptGuidePath(1, d, "things-to-do")}
              className="c1-mono text-xs font-medium uppercase tracking-wider text-[var(--c1-accent)] underline"
            >
              Read full Things to Do section ({placesFor(d.slug).length} entries) →
            </Link>
          </div>
        </SectionRule>
      )}

      {/* 04 3-day outline */}
      {d.itineraries?.map((it) => (
        <SectionRule key={it.days} index="04" title={`A calm ${it.days}-day outline`}>
          <ol className="grid gap-3 md:grid-cols-3">
            {it.plan.map((day, idx) => (
              <li key={idx} className="border border-[var(--c1-rule)] bg-[var(--c1-surface)] p-4">
                <div className="c1-mono text-[11px] uppercase tracking-wider text-[var(--c1-accent)]">
                  Day 0{idx + 1}
                </div>
                <h3 className="c1-serif mt-1 text-lg font-medium">{day.title}</h3>
                <ul className="mt-2.5 space-y-1 border-t border-[var(--c1-rule)] pt-2.5 text-sm">
                  {day.placeIds.map((id) => (
                    <li key={id} className="flex gap-2">
                      <span className="text-[var(--c1-teal)]">·</span>
                      <span>{placeById(id)?.name ?? id}</span>
                    </li>
                  ))}
                </ul>
                {day.notes && <p className="mt-2.5 text-xs leading-relaxed text-[var(--c1-muted)]">{day.notes}</p>}
              </li>
            ))}
          </ol>
        </SectionRule>
      ))}

      {/* 05 Compare */}
      {others.length > 0 && (
        <SectionRule index="05" title={`Weighing ${d.name} against somewhere else?`}>
          <div className="flex flex-wrap gap-2">
            {others.map((o) => (
              <Link
                key={o.slug}
                href={conceptComparePath(1, d.slug, o.slug)}
                className="border border-[var(--c1-rule-strong)] bg-[var(--c1-surface)] px-3.5 py-2 text-sm text-[var(--c1-ink)] transition-colors hover:border-[var(--c1-accent)] hover:text-[var(--c1-accent)]"
              >
                {d.name} vs {o.name} →
              </Link>
            ))}
          </div>
        </SectionRule>
      )}
    </div>
  );
}

function WhenToGo({ d }: { d: Destination }) {
  if (!d.months) return null;
  return (
    <div className="space-y-6">
      <C1ClimateStrip months={d.months} />

      <SectionRule index="01" title="Month-by-month almanac">
        <p className="text-sm text-[var(--c1-muted)]">
          Overall ratings weigh temperatures, rain days, crowds, and hotel pricing together.
        </p>

        {/* Mobile ruled cards */}
        <ul className="divide-y divide-[var(--c1-rule)] border border-[var(--c1-rule)] bg-[var(--c1-surface)] sm:hidden">
          {d.months.map((m, i) => (
            <li key={i} className={`p-3.5 ${m.rating === 5 ? "bg-[var(--c1-teal-soft)]/35" : ""}`}>
              <div className="flex items-center justify-between gap-2">
                <span className="c1-serif text-lg font-medium">{MONTH_LONG[i]}</span>
                <div className="flex items-center gap-2">
                  <C1Pips value={m.rating} tone={m.rating <= 2 ? "accent" : "teal"} />
                  <span className="c1-mono text-xs">{m.rating}/5</span>
                </div>
              </div>
              <div className="c1-mono mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-xs text-[var(--c1-muted)]">
                <span>
                  {cToF(m.highC)}°/{cToF(m.lowC)}°F ({m.highC}°/{m.lowC}°C)
                </span>
                <span>{m.rainDays} rain d</span>
                <span>Crowds {m.crowds}/5</span>
                <span>Prices {m.prices}/5</span>
              </div>
              {m.note && <p className="mt-1.5 text-xs text-[var(--c1-ink)]">{m.note}</p>}
            </li>
          ))}
        </ul>

        {/* Desktop broadsheet ledger table */}
        <div className="hidden overflow-x-auto border border-[var(--c1-rule)] bg-[var(--c1-surface)] sm:block">
          <table className="w-full text-sm">
            <thead className="c1-mono border-b border-[var(--c1-rule-strong)] bg-[var(--c1-well)]/70 text-left text-[11px] uppercase tracking-wider text-[var(--c1-muted)]">
              <tr>
                <th className="px-3 py-2.5 font-medium">Month</th>
                <th className="px-3 py-2.5 font-medium">Verdict</th>
                <th className="px-3 py-2.5 font-medium">High / Low</th>
                <th className="px-3 py-2.5 font-medium">Rain</th>
                <th className="px-3 py-2.5 font-medium">Crowds</th>
                <th className="px-3 py-2.5 font-medium">Prices</th>
                <th className="px-3 py-2.5 font-medium">Field note</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--c1-rule)]">
              {d.months.map((m, i) => (
                <tr key={i} className={m.rating === 5 ? "bg-[var(--c1-teal-soft)]/35" : ""}>
                  <td className="px-3 py-2.5 font-medium text-[var(--c1-ink)]">{MONTH_LONG[i]}</td>
                  <td className="px-3 py-2.5">
                    <C1Pips value={m.rating} tone={m.rating <= 2 ? "accent" : "teal"} />
                  </td>
                  <td className="c1-mono px-3 py-2.5 text-xs whitespace-nowrap">
                    {cToF(m.highC)}°/{cToF(m.lowC)}°F{" "}
                    <span className="text-[var(--c1-muted)]">
                      ({m.highC}°/{m.lowC}°C)
                    </span>
                  </td>
                  <td className="c1-mono px-3 py-2.5 text-xs">{m.rainDays} d</td>
                  <td className="c1-mono px-3 py-2.5 text-xs">{m.crowds}/5</td>
                  <td className="c1-mono px-3 py-2.5 text-xs">{m.prices}/5</td>
                  <td className="px-3 py-2.5 text-xs text-[var(--c1-muted)]">{m.note ?? "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionRule>
    </div>
  );
}

function Stay({ d }: { d: Destination }) {
  const sym = currencySym(d.currency);
  return (
    <div className="space-y-6">
      <SectionRule index="01" title="Neighborhood dossiers">
        <p className="text-sm text-[var(--c1-muted)]">
          Where you sleep sets the rhythm of your days. Each area below lists what works well and what can wear on you.
        </p>
        <div className="grid gap-4 md:grid-cols-2">
          {d.neighborhoods?.map((n, i) => (
            <article key={n.name} className="flex flex-col justify-between border border-[var(--c1-rule)] bg-[var(--c1-surface)] p-4">
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="c1-mono text-[10px] uppercase tracking-wider text-[var(--c1-muted)]">
                      Area 0{i + 1}
                    </span>
                    <h3 className="c1-serif text-xl font-medium text-[var(--c1-ink)]">{n.name}</h3>
                  </div>
                  <span className="c1-mono text-xs text-[var(--c1-muted)]">{sym.repeat(n.priceLevel)}</span>
                </div>
                <p className="text-sm text-[var(--c1-ink)]">{n.vibe}</p>
                <div className="flex flex-wrap gap-1.5 pt-0.5">
                  {n.bestFor.map((t) => (
                    <span key={t} className="bg-[var(--c1-teal-soft)] px-2 py-0.5 text-xs text-[var(--c1-teal-ink)]">
                      {TRAVELER_TYPE_LABELS[t]}
                    </span>
                  ))}
                </div>
              </div>
              <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-[var(--c1-rule)] pt-3 text-xs">
                <div>
                  <dt className="c1-mono uppercase tracking-wider text-[var(--c1-teal-ink)]">Strength</dt>
                  <dd className="mt-0.5 text-[var(--c1-ink)]">{n.pros}</dd>
                </div>
                <div>
                  <dt className="c1-mono uppercase tracking-wider text-[var(--c1-accent-ink)]">Trade-off</dt>
                  <dd className="mt-0.5 text-[var(--c1-muted)]">{n.cons}</dd>
                </div>
              </dl>
            </article>
          ))}
        </div>
      </SectionRule>
    </div>
  );
}

function ThingsToDo({ d }: { d: Destination }) {
  const all = placesFor(d.slug);
  const sym = currencySym(d.currency);
  const bookFirst = all.filter((p) => p.bookAhead);
  const tiers = [
    ["must-see", "02", "Core sights"],
    ["worth-it", "03", "Worth your time"],
    ["interest", "04", "If it matches your interest"],
  ] as const;

  return (
    <div className="space-y-8">
      {bookFirst.length > 0 && (
        <SectionRule index="01" title="Book before you fly">
          <div className="divide-y divide-[var(--c1-rule)] border border-[var(--c1-accent)]/40 bg-[var(--c1-accent-soft)]/50">
            {bookFirst.map((p) => (
              <div key={p.id} className="flex flex-wrap items-baseline justify-between gap-2 px-4 py-2.5 text-sm">
                <span className="font-medium text-[var(--c1-ink)]">{p.name}</span>
                <span className="c1-mono text-xs text-[var(--c1-accent-ink)]">{p.bookAhead}</span>
              </div>
            ))}
          </div>
        </SectionRule>
      )}

      {tiers.map(([tier, idx, title]) => {
        const list = all.filter((p) => p.tier === tier);
        if (!list.length) return null;
        return (
          <SectionRule key={tier} index={idx} title={title}>
            <div className="grid gap-3 sm:grid-cols-2">
              {list.map((p) => (
                <PlaceDossier key={p.id} p={p} sym={sym} />
              ))}
            </div>
          </SectionRule>
        );
      })}

      {d.dayTrips?.length ? (
        <SectionRule index="05" title="Easy day trips">
          <div className="grid gap-3 sm:grid-cols-3">
            {d.dayTrips.map((t) => {
              const linked = getDestination(t.destination);
              return (
                <div key={t.destination} className="border border-[var(--c1-rule)] bg-[var(--c1-surface)] p-4">
                  <div className="c1-mono text-xs text-[var(--c1-accent)]">{t.travelTime}</div>
                  <h3 className="c1-serif mt-1 text-lg font-medium">
                    {linked ? (
                      <Link href={conceptGuidePath(1, linked)} className="underline hover:text-[var(--c1-accent)]">
                        {linked.name}
                      </Link>
                    ) : (
                      t.destination
                    )}
                  </h3>
                  <p className="mt-1 text-xs text-[var(--c1-muted)]">{t.how}</p>
                </div>
              );
            })}
          </div>
        </SectionRule>
      ) : null}
    </div>
  );
}

function Costs({ d }: { d: Destination }) {
  const cur = d.currency ?? "USD";
  return (
    <div className="space-y-8">
      <SectionRule index="01" title="Daily budget tiers">
        <p className="text-sm text-[var(--c1-muted)]">
          Per person, per day, sharing a double room. Sample guide figures — change currency in your ledger.
        </p>
        <div className="grid gap-3 sm:grid-cols-2">
          {d.budget?.map((b) => {
            const total = b.stay + b.food + b.transport + b.activities;
            const isMid = b.tier === "Mid";
            return (
              <div
                key={b.tier}
                className={`border p-4 ${
                  isMid
                    ? "border-[var(--c1-teal)] bg-[var(--c1-teal-soft)]/30"
                    : "border-[var(--c1-rule)] bg-[var(--c1-surface)]"
                }`}
              >
                <div className="flex items-baseline justify-between gap-2">
                  <span className="c1-mono text-xs font-medium uppercase tracking-wider text-[var(--c1-muted)]">
                    {b.tier} {isMid ? "· Benchmark" : ""}
                  </span>
                  <span className="c1-serif text-2xl font-medium text-[var(--c1-ink)] tabular-nums">
                    <Money amount={total} currency={cur} />
                    <span className="c1-mono text-xs text-[var(--c1-muted)]"> /day</span>
                  </span>
                </div>
                {/* Proportional bar */}
                <div className="mt-3 flex h-2 overflow-hidden bg-[var(--c1-well)]">
                  <span style={{ width: `${(b.stay / total) * 100}%` }} className="bg-[var(--c1-ink)]" />
                  <span style={{ width: `${(b.food / total) * 100}%` }} className="bg-[var(--c1-accent)]" />
                  <span style={{ width: `${(b.activities / total) * 100}%` }} className="bg-[var(--c1-teal)]" />
                  <span style={{ width: `${(b.transport / total) * 100}%` }} className="bg-[var(--c1-rule-strong)]" />
                </div>
                <dl className="c1-mono mt-3 grid grid-cols-2 gap-x-4 gap-y-1 text-xs text-[var(--c1-muted)]">
                  <div className="flex justify-between">
                    <dt>Stay</dt>
                    <dd className="text-[var(--c1-ink)]">
                      <Money amount={b.stay} currency={cur} />
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt>Food</dt>
                    <dd className="text-[var(--c1-ink)]">
                      <Money amount={b.food} currency={cur} />
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt>Activities</dt>
                    <dd className="text-[var(--c1-ink)]">
                      <Money amount={b.activities} currency={cur} />
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt>Transit</dt>
                    <dd className="text-[var(--c1-ink)]">
                      <Money amount={b.transport} currency={cur} />
                    </dd>
                  </div>
                </dl>
              </div>
            );
          })}
        </div>
      </SectionRule>

      {d.everydayPrices && (
        <SectionRule index="02" title="Everyday benchmark prices">
          <ul className="grid gap-x-6 divide-y divide-[var(--c1-rule)] border-y border-[var(--c1-rule)] bg-[var(--c1-surface)] px-4 sm:grid-cols-2">
            {d.everydayPrices.map((p) => (
              <li key={p.item} className="flex items-baseline justify-between gap-3 py-2.5 text-sm">
                <span className="text-[var(--c1-ink)]">{p.item}</span>
                <span className="c1-mono shrink-0 font-medium text-[var(--c1-ink)] tabular-nums">
                  <Money amount={p.price} currency={cur} />
                </span>
              </li>
            ))}
          </ul>
        </SectionRule>
      )}
    </div>
  );
}

function GettingAround({ d }: { d: Destination }) {
  const g = d.gettingThere;
  return (
    <div className="space-y-8">
      {g && (
        <SectionRule index="01" title="Arrival & entry rules">
          <div className="border-l-2 border-[var(--c1-accent)] bg-[var(--c1-surface)] p-4 text-sm">
            <div className="c1-mono text-[11px] uppercase tracking-wider text-[var(--c1-accent-ink)]">
              Entry rules (US travelers · checked {g.entryRules.asOf})
            </div>
            <p className="mt-1.5 leading-relaxed">{g.entryRules.summary}</p>
            <a href={g.entryRules.url} target="_blank" rel="noreferrer" className="mt-2 inline-block text-xs font-medium text-[var(--c1-teal-ink)] underline">
              Official entry guidance →
            </a>
          </div>
          <p className="c1-mono text-xs text-[var(--c1-muted)]">
            Airports: {g.airports.map((a) => `${a.name} (${a.code})`).join(" · ")}
          </p>
          <div className="divide-y divide-[var(--c1-rule)] border border-[var(--c1-rule)] bg-[var(--c1-surface)]">
            {g.transfers.map((t) => (
              <div key={t.option} className="grid gap-1 p-3.5 text-sm sm:grid-cols-[1fr_auto] sm:items-baseline">
                <div>
                  <div className="font-medium text-[var(--c1-ink)]">{t.option}</div>
                  {t.notes && <div className="text-xs text-[var(--c1-muted)]">{t.notes}</div>}
                </div>
                <div className="c1-mono text-xs text-[var(--c1-ink)]">
                  {t.minutes} min · {t.cost}
                </div>
              </div>
            ))}
          </div>
        </SectionRule>
      )}

      {d.gettingAround && (
        <SectionRule index="02" title="Moving around the city">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-2 border border-[var(--c1-rule)] bg-[var(--c1-surface)] p-4 sm:col-span-2">
              <div className="flex items-center gap-2.5">
                <span className="c1-mono text-xs uppercase tracking-wider text-[var(--c1-muted)]">Walkability</span>
                <C1Pips value={d.gettingAround.walkability} />
              </div>
              <p className="text-sm leading-relaxed">{d.gettingAround.summary}</p>
              {d.gettingAround.passes && <p className="text-xs text-[var(--c1-muted)]">{d.gettingAround.passes}</p>}
            </div>
            <div className="border border-[var(--c1-rule)] bg-[var(--c1-surface)] p-4">
              <div className="c1-mono text-xs uppercase tracking-wider text-[var(--c1-accent-ink)]">Driving</div>
              <p className="mt-1.5 text-sm leading-relaxed">{d.gettingAround.car}</p>
            </div>
          </div>
        </SectionRule>
      )}
    </div>
  );
}

function Food({ d }: { d: Destination }) {
  if (!d.food) return null;
  return (
    <div className="space-y-6">
      <SectionRule index="01" title="What to order">
        <div className="grid gap-3 sm:grid-cols-2">
          {d.food.dishes.map((x) => (
            <div key={x.name} className="border border-[var(--c1-rule)] bg-[var(--c1-surface)] p-4">
              <h3 className="c1-serif text-lg font-medium">{x.name}</h3>
              <p className="mt-1 text-sm text-[var(--c1-muted)]">{x.note}</p>
            </div>
          ))}
        </div>
        <div className="border-l-2 border-[var(--c1-teal)] bg-[var(--c1-teal-soft)]/50 p-4 text-sm">
          <span className="c1-mono block text-[11px] uppercase tracking-wider text-[var(--c1-teal-ink)]">
            Local dining rhythm
          </span>
          <p className="mt-1 text-[var(--c1-ink)]">{d.food.tips}</p>
        </div>
      </SectionRule>
    </div>
  );
}

function Events({ d }: { d: Destination }) {
  const events = [...(d.events ?? [])].sort((a, b) => a.month - b.month);
  return (
    <SectionRule index="01" title="Annual calendar">
      <ol className="divide-y divide-[var(--c1-rule)] border border-[var(--c1-rule)] bg-[var(--c1-surface)]">
        {events.map((e) => (
          <li key={e.name} className="flex gap-4 p-4">
            <div className="c1-mono w-12 shrink-0 text-xs font-semibold uppercase tracking-wider text-[var(--c1-accent)]">
              {MONTH_NAMES[e.month - 1]}
            </div>
            <div>
              <h3 className="c1-serif text-lg font-medium">{e.name}</h3>
              <p className="mt-0.5 text-sm text-[var(--c1-muted)]">{e.description}</p>
            </div>
          </li>
        ))}
      </ol>
    </SectionRule>
  );
}

function Safety({ d }: { d: Destination }) {
  const p = d.practical;
  return (
    <div className="space-y-8">
      <AdvisoryNotice d={d} full />
      {p && (
        <SectionRule index="01" title="Safety & accessibility">
          <div className="grid gap-3 sm:grid-cols-2">
            {[
              ["Staying safe", p.safetyNotes],
              ["Common scams", p.scams],
              ["Emergency number", p.emergency],
              ["Accessibility", p.accessibility],
            ].map(([label, text]) => (
              <div key={label} className="border border-[var(--c1-rule)] bg-[var(--c1-surface)] p-4">
                <h3 className="c1-mono text-xs uppercase tracking-wider text-[var(--c1-muted)]">{label}</h3>
                <p className="mt-1.5 text-sm leading-relaxed">{text}</p>
              </div>
            ))}
          </div>
        </SectionRule>
      )}
      {p && (
        <SectionRule index="02" title="Practical ledger">
          <dl className="grid gap-4 border border-[var(--c1-rule)] bg-[var(--c1-surface)] p-4 text-sm sm:grid-cols-2">
            {[
              ["Language", p.languages],
              ["Plugs", p.plugs],
              ["Tipping", p.tipping],
              ["Tap water", p.tapWater],
              ["Currency", d.currency ?? "—"],
            ].map(([k, v]) => (
              <div key={k}>
                <dt className="c1-mono text-[11px] uppercase tracking-wider text-[var(--c1-muted)]">{k}</dt>
                <dd className="mt-0.5 text-[var(--c1-ink)]">{v}</dd>
              </div>
            ))}
          </dl>
        </SectionRule>
      )}
    </div>
  );
}

function Reviews({ d, ratings }: { d: Destination; ratings: RatingSummary }) {
  return (
    <div className="space-y-8">
      <div className="grid gap-4 border border-[var(--c1-rule)] bg-[var(--c1-surface)] p-4 sm:grid-cols-3">
        <div>
          <div className="c1-mono text-[11px] uppercase tracking-wider text-[var(--c1-muted)]">Blended score</div>
          <div className="c1-serif mt-1 text-4xl font-medium tabular-nums">{ratings.overall?.toFixed(1) ?? "—"}</div>
          <p className="c1-mono mt-1 text-xs text-[var(--c1-muted)]">
            Experts {ratings.expertOverall?.toFixed(1) ?? "n/a"} · Travelers {ratings.travelerOverall?.toFixed(1) ?? "n/a"}
          </p>
        </div>
        <ul className="grid gap-x-6 gap-y-2 sm:col-span-2 sm:grid-cols-2">
          {ratings.categories.map((c) => (
            <li key={c.key} className="flex items-center gap-2.5 text-xs">
              <span className="w-24 shrink-0 text-[var(--c1-muted)]">{RATING_LABELS[c.key]}</span>
              <span className="h-1.5 flex-1 bg-[var(--c1-well)]">
                <span className="block h-full bg-[var(--c1-teal)]" style={{ width: `${(c.value / 5) * 100}%` }} />
              </span>
              <span className="c1-mono w-7 text-right font-medium">{c.value.toFixed(1)}</span>
            </li>
          ))}
        </ul>
      </div>

      <SectionRule index="01" title="Expert assessments">
        <p className="text-xs leading-relaxed text-[var(--c1-muted)]">
          Scores marked &ldquo;Estimated by Somewhere Easy&rdquo; reflect our reading of an expert&apos;s published review,
          never a rating they submitted. Experts may claim and edit their entry.
        </p>
        <div className="grid gap-3 md:grid-cols-2">
          {d.expertReviews?.map((r) => (
            <article key={r.expert} className="space-y-2.5 border border-[var(--c1-rule)] bg-[var(--c1-surface)] p-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="c1-serif text-lg font-medium">{r.expert}</h3>
                  <p className="text-xs text-[var(--c1-muted)]">{r.role}</p>
                </div>
                <div className="text-right">
                  <div className="c1-serif text-2xl font-medium tabular-nums">{r.scores.overall.toFixed(1)}</div>
                  <span
                    className={`c1-mono inline-block px-2 py-0.5 text-[10px] uppercase ${
                      r.kind === "claimed"
                        ? "bg-[var(--c1-teal-soft)] text-[var(--c1-teal-ink)]"
                        : "bg-[var(--c1-well)] text-[var(--c1-muted)]"
                    }`}
                  >
                    {r.kind === "claimed" ? "Their own score" : "Estimated by us"}
                  </span>
                </div>
              </div>
              <p className="text-sm leading-relaxed">{r.summary}</p>
            </article>
          ))}
        </div>
      </SectionRule>

      <SectionRule index="02" title="Traveler reports">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-[var(--c1-muted)]">Every review is published, including rough trips.</p>
          <Link
            href={conceptSignupPath(1, { next: "review", destination: d.slug })}
            className="border border-[var(--c1-ink)] px-3 py-1.5 text-xs font-medium text-[var(--c1-ink)] hover:bg-[var(--c1-ink)] hover:text-white"
          >
            Add your trip report
          </Link>
        </div>
        <div className="divide-y divide-[var(--c1-rule)] border border-[var(--c1-rule)] bg-[var(--c1-surface)]">
          {d.travelerReviews?.map((r, i) => (
            <article key={i} className="space-y-2 p-4">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="c1-mono font-semibold text-[var(--c1-ink)]">{r.scores.overall.toFixed(1)}/5</span>
                <span className="font-medium">{TRAVELER_TYPE_LABELS[r.travelerType]}</span>
                <span className="c1-mono text-[var(--c1-muted)]">
                  · {r.tripDays} days · {MONTH_LONG[Number(r.month.slice(5)) - 1]} {r.month.slice(0, 4)}
                </span>
                {r.verified && (
                  <span className="bg-[var(--c1-teal-soft)] px-2 py-0.5 text-[var(--c1-teal-ink)]">Verified trip</span>
                )}
                {!r.wouldReturn && (
                  <span className="bg-[var(--c1-accent-soft)] px-2 py-0.5 text-[var(--c1-accent-ink)]">
                    Would not return
                  </span>
                )}
              </div>
              <p className="text-sm leading-relaxed text-[var(--c1-ink)]">{r.text}</p>
            </article>
          ))}
        </div>
      </SectionRule>
    </div>
  );
}

export function C1TabBody({ tab, d, ratings }: { tab: TabKey; d: Destination; ratings: RatingSummary }) {
  switch (tab) {
    case "":
      return <Overview d={d} />;
    case "when-to-go":
      return <WhenToGo d={d} />;
    case "where-to-stay":
      return <Stay d={d} />;
    case "things-to-do":
      return <ThingsToDo d={d} />;
    case "costs":
      return <Costs d={d} />;
    case "getting-around":
      return <GettingAround d={d} />;
    case "food":
      return <Food d={d} />;
    case "events":
      return <Events d={d} />;
    case "safety":
      return <Safety d={d} />;
    case "reviews":
      return <Reviews d={d} ratings={ratings} />;
  }
}
