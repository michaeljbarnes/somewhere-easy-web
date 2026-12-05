import Link from "next/link";
import { ancestry } from "@/app/concepts/_shared/content";
import { fullGuides, visitable } from "../_shared/guides";
import { cCompare, cGuide } from "../_shared/paths";
import { AskButton } from "./_ui/AskDock";
import { fitSource } from "./_ui/fit";
import { FitMatrix, MonthRibbons, RankedPlaces, type RankItem } from "./_ui/islands";
import { Arrow, card, Eyebrow, lineButton, Section, solidButton } from "./_ui/kit";
import { LensSentence } from "./_ui/lens";

export default function Home() {
  const full = fullGuides();
  const items: RankItem[] = visitable().map((d) => ({
    slug: d.slug,
    name: d.name,
    where: ancestry(d).at(-2)?.name ?? "",
    href: cGuide(2, d),
    summary: d.summary,
    src: fitSource(d),
    goodFor: d.goodFor,
    notFor: d.notFor,
    target: { coordinates: d.coordinates, gettingThere: d.gettingThere ? { directFrom: d.gettingThere.directFrom } : undefined },
    days: d.daysNeeded,
  }));

  return (
    <div className="space-y-12 pt-8 sm:space-y-16 sm:pt-14">
      <section className="space-y-6">
        <div className="space-y-4">
          <Eyebrow>Calm, clear travel guides</Eyebrow>
          <h1 className="font-l-display text-[clamp(3.25rem,17vw,8.5rem)] leading-[0.86] font-extrabold tracking-[-0.055em]">
            Who&apos;s
            <br />
            going?
          </h1>
          <p className="max-w-[36rem] text-[1.125rem] leading-snug text-l-muted sm:text-[1.3rem]">
            Say who&apos;s going and when, once. Every guide, answer and plan then starts from your trip, so you only read what applies to you.
          </p>
        </div>
        <div className={`${card} sm:p-8`}>
          <Eyebrow>Your lens</Eyebrow>
          <LensSentence className="mt-2 text-[clamp(1.6rem,7.4vw,3.25rem)]" />
          <p className="mt-4 text-sm text-l-muted">Kept on this device. Change it anywhere, any time.</p>
        </div>
      </section>

      <Section id="places" title="Sorted for your trip" note="Set your lens and the places with a full guide sort themselves by how well they fit. Change it and watch the order move.">
        <RankedPlaces items={items} />
      </Section>

      <div className="grid gap-x-6 gap-y-12 lg:grid-cols-2">
        <Section title="Who each place suits" note="Fit out of 5. Tap a row to plan as that traveler.">
          <div className={card}>
            <FitMatrix cols={full.map((d) => ({ name: d.name, href: cGuide(2, d), who: d.travelerFit ?? {} }))} caption="How well each place suits each kind of traveler, out of 5" />
          </div>
        </Section>
        <Section title="The year in each place" note="Each month out of 5. Clay is a month to skip, teal is a good one. The number says the same thing.">
          <div className={card}>
            <MonthRibbons rows={full.map((d) => ({ name: d.name, months: (d.months ?? []).map((m) => m.rating) }))} />
          </div>
          {full.length > 1 && (
            <Link href={cCompare(2, full[0].slug, full[1].slug)} className="flex items-center justify-between gap-4 rounded-3xl bg-l-card p-5 hover:shadow-[inset_0_0_0_2px_var(--color-l-ink)] sm:p-6">
              <span>
                <span className="block text-[13px] font-semibold text-l-muted">Side by side</span>
                <span className="font-l-display text-[1.5rem] leading-tight font-bold tracking-[-0.02em]">
                  {full[0].name} or {full[1].name}, for your trip
                </span>
              </span>
              <Arrow />
            </Link>
          )}
        </Section>
      </div>

      <section className="rounded-3xl bg-l-ink p-6 text-white sm:p-10">
        <h2 className="max-w-[26rem] font-l-display text-[clamp(1.9rem,8vw,3rem)] leading-[1] font-bold tracking-[-0.03em]">The planner already knows your lens.</h2>
        <p className="mt-3 max-w-[32rem] text-[17px] text-white/80">Ask from any page. It has read the guide you&apos;re on, so you never explain who&apos;s going twice. Your first conversation is free.</p>
        <div className="mt-5 flex flex-wrap gap-2.5">
          <AskButton className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-[15px] font-semibold text-l-ink">
            Ask the planner <Arrow />
          </AskButton>
        </div>
      </section>
    </div>
  );
}
