import Link from "next/link";
import { ancestry, bestMonths, isFullGuide } from "@/app/concepts/_shared/content";
import { fullGuides, visitable } from "../_shared/guides";
import { cChat, cCompare, cGuide } from "../_shared/paths";
import { HomeLine, type HomeStop } from "./_ui/HomeLine";
import { Arrow, blackButton, boxButton, h2, Line, LineBadge, lineStyle, link, mono, Stop, stopTitle } from "./_ui/line";
import { STOPS, type Phase } from "./_ui/stops";

const PHASES: Phase[] = ["Before you book", "Getting there", "On the ground", "Afterwards"];

export default function Home() {
  const stops: HomeStop[] = visitable().map((d) => ({
    slug: d.slug,
    name: d.name,
    where: ancestry(d).at(-2)?.name ?? "",
    href: cGuide(3, d),
    full: isFullGuide(d),
    days: d.daysNeeded,
    best: isFullGuide(d) ? bestMonths(d) : undefined,
    summary: d.summary,
    target: { coordinates: d.coordinates, gettingThere: d.gettingThere ? { directFrom: d.gettingThere.directFrom } : undefined },
  }));
  const full = fullGuides();
  const sample = full[0];

  return (
    <div className="space-y-14 pt-8 sm:space-y-20 sm:pt-14">
      <section className="space-y-5">
        <p className={`${mono} text-t-muted`}>Calm, clear travel guides</p>
        <h1 className="text-[clamp(3rem,15vw,7.5rem)] leading-[0.88] font-black tracking-[-0.045em]">
          A trip runs
          <br />
          one way.
        </h1>
        <p className="max-w-[36rem] text-[1.125rem] leading-snug sm:text-[1.3rem]">
          Book, fly, land, settle in, wander, come home. Every guide is laid along that line, so you always know where you are and what comes next. At the end of it, the planner puts your trip together.
        </p>
        <p className="flex flex-wrap gap-2">
          <Link href="#lines" className={blackButton}>
            Find your line <Arrow />
          </Link>
          <Link href={cChat(3, "europe")} className={boxButton}>
            Ask the planner
          </Link>
        </p>
      </section>

      <section id="lines" className="scroll-mt-6">
        <h2 className={h2}>Every line, from your airport</h2>
        <p className="mt-1.5 mb-6 max-w-[40rem] text-[15px] text-t-muted">Solid track is a full guide. Dashed track is still being built. Flight times marked as estimates are our own rough figures.</p>
        <HomeLine stops={stops} />
      </section>

      {sample && (
        <section style={lineStyle(sample.slug)}>
          <h2 className={h2}>How every guide runs</h2>
          <p className="mt-1.5 mb-6 max-w-[40rem] text-[15px] text-t-muted">
            The same stops, in the same order, on every line. Here is the <LineBadge>{sample.name} line</LineBadge>
          </p>
          <Line label={`Stops on the ${sample.name} line`}>
            <Stop first mark="major">
              <p className={`${mono} text-t-muted`}>Start</p>
              <h3 className={stopTitle}>
                <Link href={cGuide(3, sample)} className={link}>
                  Overview
                </Link>
              </h3>
              <p className="text-[15px] text-t-muted">The whole trip in one scroll.</p>
            </Stop>
            {PHASES.map((ph) => (
              <Stop key={ph}>
                <p className={`${mono} text-t-muted`}>{ph}</p>
                <p className="flex flex-wrap gap-x-4 gap-y-1 text-[1.2rem] leading-7 font-bold">
                  {STOPS.filter((s) => s.phase === ph).map((s) => (
                    <Link key={s.tab} href={cGuide(3, sample, s.tab)} className={link}>
                      {s.name}
                    </Link>
                  ))}
                </p>
              </Stop>
            ))}
            <Stop last mark="terminal">
              <p className={`${mono} text-t-muted`}>End of the line</p>
              <h3 className={stopTitle}>
                <Link href={cChat(3, sample.slug)} className={link}>
                  The planner
                </Link>
              </h3>
              <p className="text-[15px] text-t-muted">It has read every stop. Your first conversation is free.</p>
            </Stop>
          </Line>
        </section>
      )}

      {full.length > 1 && (
        <section className="border-4 border-t-ink p-5 sm:p-8">
          <p className="flex flex-wrap gap-2">
            {full.slice(0, 2).map((d) => (
              <span key={d.slug} style={lineStyle(d.slug)}>
                <LineBadge>{d.name} line</LineBadge>
              </span>
            ))}
          </p>
          <h2 className="mt-3 max-w-[30rem] text-[clamp(1.9rem,8vw,3rem)] leading-none font-black tracking-[-0.03em]">Two lines, side by side.</h2>
          <p className="mt-3 max-w-[34rem] text-[17px]">Stop for stop, {full[0].name} against {full[1].name}: what each costs, how far it is and what to book.</p>
          <p className="mt-5">
            <Link href={cCompare(3, full[0].slug, full[1].slug)} className={blackButton}>
              Compare {full[0].name} and {full[1].name} <Arrow />
            </Link>
          </p>
        </section>
      )}
    </div>
  );
}
