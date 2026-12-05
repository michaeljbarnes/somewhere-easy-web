"use client";

import Link from "next/link";
import { useState } from "react";
import { YES, bestMonths, fullGuides, italy, midBudget, presentationSummary } from "@/concepts/shared/facts";
import { conceptPaths } from "@/concepts/shared/paths";
import { Gauge } from "@/concepts/dial/gauge";
import { SettingForm, useDial } from "@/concepts/dial/profile";
import { handledNote, handleValue, homeLede, orderedForYou } from "@/concepts/dial/score";

const paths = conceptPaths(1);

export function DialHome({ forceSetting }: { forceSetting: boolean }) {
  const { ready, profile, skipped } = useDial();
  const [editing, setEditing] = useState(false);
  const showForm = forceSetting || editing || (ready && !profile && !skipped);

  if (!ready) {
    return <p className="text-muted">Your setting stays on this device.</p>;
  }

  if (showForm) {
    return <SettingForm onDone={() => setEditing(false)} />;
  }

  const guides = orderedForYou(fullGuides(), profile);
  const lead = guides[0];

  return (
    <div className="space-y-10">
      <div className="space-y-3">
        <p className="text-xs tracking-[0.16em] text-muted uppercase">The handle</p>
        <h1 className="font-serif text-4xl leading-tight">We take the planning on.</h1>
        <p className="max-w-xl text-lg text-muted">
          {profile
            ? homeLede(profile)
            : "No setting yet. The guides below are the ones we can already plan. Set the handle when you want the bookings shaped for you."}
        </p>
        {!profile && (
          <button type="button" onClick={() => setEditing(YES)} className="text-sm text-sea underline">
            Set the handle
          </button>
        )}
      </div>

      <section className="rounded-3xl border border-line bg-card p-5 sm:p-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="min-w-0 space-y-2">
            <p className="text-sm text-muted">First guide we can plan</p>
            <h2 className="font-serif text-3xl">
              <Link href={paths.place(lead.slug)} className="underline-offset-4 hover:underline">
                {lead.name}
              </Link>
            </h2>
            <p className="max-w-md text-sm">{handledNote(lead, profile)}</p>
          </div>
          <Gauge value={handleValue(profile)} label="How much of the planning we take on" />
        </div>
        <p className="mt-3 text-sm text-muted">The needle is your setting. It is not a score of {lead.name}.</p>
        <Link href={paths.chat(lead.slug)} className="mt-4 inline-block rounded-full bg-sea px-4 py-2.5 text-sm font-medium text-white">
          Let the planner handle {lead.name}
        </Link>
      </section>

      <section className="space-y-3">
        <h2 className="font-serif text-2xl">Full guides</h2>
        <ol className="divide-y divide-line border-y border-line">
          {guides.map((d, i) => {
            const budget = midBudget(d);
            return (
              <li key={d.slug} className="py-4">
                <p className="text-sm text-muted tabular-nums">{String(i + 1).padStart(2, "0")}</p>
                <Link href={paths.place(d.slug)} className="font-serif text-2xl underline-offset-4 hover:underline">
                  {d.name}
                </Link>
                <p className="mt-1 text-sm text-muted">{handledNote(d, profile)}</p>
                <p className="mt-2 text-sm">
                  {bestMonths(d)}
                  {d.daysNeeded ? ` · ${d.daysNeeded} days` : ""}
                  {budget ? ` · sample mid ${budget.label}` : ""}
                </p>
              </li>
            );
          })}
        </ol>
      </section>

      <section className="space-y-2">
        <h2 className="font-serif text-2xl">
          <Link href={paths.italy} className="underline-offset-4 hover:underline">
            {italy().name}
          </Link>
        </h2>
        <p className="text-muted">{presentationSummary(italy())}</p>
        <p>
          <Link href={paths.compare} className="text-sea underline">
            Compare what we handle in Rome and London
          </Link>
        </p>
      </section>
    </div>
  );
}
