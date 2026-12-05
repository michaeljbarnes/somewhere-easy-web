import type { Metadata } from "next";
import Link from "next/link";
import { ancestry, bestMonths, isFullGuide } from "@/lib/content";
import { summarize } from "@/lib/ratings";
import { fullGuides, visitable } from "../_shared/guides";
import { cChat, cCompare, cGuide } from "../_shared/paths";
import { FlightTime, HomeCity } from "../_shared/prefs";
import { DECISIONS } from "./_ui/decisions";
import { Arrow, Evidence, Label, Leader, lineButton, Mark, penButton, Reason, textLink, Ticks } from "./_ui/kit";
import { answers } from "./_ui/tabs";

export const metadata: Metadata = {
  title: "Somewhere Easy: calm, clear travel guides",
  description: "Travel guides that settle the five decisions behind every trip, and a planner to talk to when you want help.",
  alternates: { canonical: "/" },
};

export default function Home() {
  const full = fullGuides();
  const soon = visitable().filter((d) => !isFullGuide(d));
  const sample = full[0];
  const a = answers(sample);

  return (
    <div className="space-y-16 pt-10 sm:space-y-24 sm:pt-16">
      <section className="grid gap-x-14 gap-y-10 lg:grid-cols-[minmax(0,1fr)_23rem] lg:items-end">
        <div className="space-y-6">
          <Label>Calm, clear travel guides</Label>
          <h1 className="font-b-display text-[clamp(3rem,13.5vw,6.75rem)] leading-[0.94] tracking-[-0.035em] text-balance">
            A trip is <Mark>five decisions</Mark>.
          </h1>
          <Reason>
            Whether to go, when, for how long, where to stay and what to spend. Each guide settles them one at a time. Then a
            planner you can talk to turns your answers into a trip.
          </Reason>
          <div className="flex flex-wrap gap-3">
            <Link href={cGuide(1, sample)} className={penButton}>
              Start with {sample.name} <Arrow />
            </Link>
            <Link href="#guides" className={lineButton}>
              See all guides
            </Link>
          </div>
        </div>

        <aside aria-label={`Example: the ${sample.name} guide in five answers`} className="rounded-lg border border-b-ink bg-b-card p-5">
          <div className="flex items-baseline justify-between">
            <Label>A guide, in five answers</Label>
          </div>
          <p className="mt-1 mb-4 font-b-display text-[2rem] leading-none italic">{sample.name}</p>
          <ol className="divide-y divide-b-line border-y border-b-line">
            {DECISIONS.map((x) => (
              <li key={x.key}>
                <Link href={cGuide(1, sample, x.tab)} className="group grid grid-cols-[1.75rem_minmax(0,1fr)] items-baseline py-2.5 hover:bg-b-pen-soft/60">
                  <span className="font-b-mono text-[11px] text-b-muted">{x.n}</span>
                  <span>
                    <span className="block text-[13px] text-b-muted">{x.asks}</span>
                    <span className="font-b-display text-[1.3rem] leading-tight">
                      <Mark>{a[x.key]}</Mark>
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ol>
          <p className="mt-3 text-sm text-b-muted">Our answers, from the guide. You make the call on each.</p>
        </aside>
      </section>

      <Evidence id="guides" title="Start a brief" note="Full guides">
        <ul className="grid gap-x-12 gap-y-10 md:grid-cols-2">
          {full.map((d) => {
            const r = summarize(d);
            const ans = answers(d);
            return (
              <li key={d.slug} className="flex flex-col">
                <div className="flex items-baseline justify-between gap-4">
                  <h3 className="font-b-display text-[3rem] leading-none font-medium tracking-[-0.02em]">
                    <Link href={cGuide(1, d)} className="hover:underline hover:decoration-2 hover:underline-offset-4">
                      {d.name}
                    </Link>
                  </h3>
                  <span className="font-b-mono text-[11px] tracking-[0.12em] text-b-muted uppercase">{ancestry(d).at(-2)?.name}</span>
                </div>
                <p className="mt-3 font-b-display text-[1.45rem] leading-snug">{ans.go}.</p>
                <p className="mt-1.5 text-[15px] text-b-muted">{d.summary}</p>
                <div className="mt-4 space-y-1.5 text-[15px]">
                  <Leader label="Ease">
                    <span className="inline-flex items-center gap-2">
                      <Ticks value={d.ease?.overall ?? 0} /> {d.ease?.overall}/5
                    </span>
                  </Leader>
                  <Leader label="Best months">{bestMonths(d)}</Leader>
                  <Leader label="Give it">{ans.days}</Leader>
                  <Leader label="Mid-range">{ans.tier}</Leader>
                  <Leader
                    label={
                      <>
                        From <HomeCity />
                      </>
                    }
                  >
                    <FlightTime to={d} />
                  </Leader>
                  {r.overall !== null && <Leader label={`Rated, ${r.count} reviews`}>{r.overall.toFixed(1)} of 5</Leader>}
                </div>
                <Link href={cGuide(1, d)} className={`${penButton} mt-5 self-start`}>
                  Start the {d.name} brief <Arrow />
                </Link>
              </li>
            );
          })}
        </ul>
      </Evidence>

      {full.length > 1 && (
        <Evidence title="Stuck between two?">
          <Link
            href={cCompare(1, full[0].slug, full[1].slug)}
            className="group flex items-center justify-between gap-4 rounded-lg border border-b-ink p-5 hover:bg-b-pen-soft sm:p-7"
          >
            <span>
              <span className="block font-b-display text-[clamp(2rem,8vw,3.25rem)] leading-none tracking-[-0.02em]">
                {full[0].name} <span className="italic">or</span> {full[1].name}?
              </span>
              <span className="mt-2 block text-[15px] text-b-muted">Side by side, decision by decision, with a plain verdict at the top.</span>
            </span>
            <Arrow className="text-2xl text-b-pen transition-transform group-hover:translate-x-1" />
          </Link>
        </Evidence>
      )}

      <Evidence title="On the way" note="Short pages for now">
        <ul className="grid gap-x-10 sm:grid-cols-2">
          {soon.map((d) => (
            <li key={d.slug} className="border-b border-b-line py-3">
              <Leader
                label={
                  <Link href={cGuide(1, d)} className={`font-b-display text-xl ${textLink}`}>
                    {d.name}
                  </Link>
                }
              >
                <span className="text-sm font-normal text-b-muted">{ancestry(d).at(-2)?.name}</span>
              </Leader>
            </li>
          ))}
        </ul>
      </Evidence>

      <section className="rounded-lg bg-b-ink p-6 text-b-paper sm:p-10">
        <p className="font-b-mono text-[11px] tracking-[0.14em] text-b-line uppercase">Rather talk it through?</p>
        <p className="mt-2 max-w-[36rem] font-b-display text-[clamp(1.9rem,7vw,3rem)] leading-[1.05] tracking-[-0.02em]">
          Tell the planner what you know. It will ask about the rest.
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
          <Link href={cChat(1, "europe")} className="inline-flex items-center gap-2 rounded-full bg-b-mark px-5 py-3 text-[15px] font-medium text-b-ink hover:bg-b-paper">
            Ask the planner <Arrow />
          </Link>
          <span className="text-sm text-b-line">Your first conversation is free. After that, a free account.</span>
        </div>
      </section>
    </div>
  );
}
