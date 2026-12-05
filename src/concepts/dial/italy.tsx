"use client";

import Link from "next/link";
import { isPlaceSlug, italy, italyPlaces } from "@/concepts/shared/facts";
import { conceptPaths } from "@/concepts/shared/paths";
import { Gauge } from "@/concepts/dial/gauge";
import { useDial } from "@/concepts/dial/profile";
import { easeForYou, forYouNote, homeLede, orderedByEase } from "@/concepts/dial/score";

const paths = conceptPaths(1);

export function DialItaly() {
  const { ready, profile } = useDial();
  const hub = italy();
  const places = orderedByEase(italyPlaces(), ready ? profile : null);

  return (
    <article className="space-y-8">
      <p className="text-sm text-muted">
        <Link href={paths.home} className="underline">
          Somewhere Easy
        </Link>{" "}
        / Europe / Italy
      </p>
      <header className="space-y-3">
        <h1 className="font-serif text-4xl">{hub.name}</h1>
        <p className="text-lg text-muted">{hub.summary}</p>
        <p className="text-sm">
          {profile && ready ? homeLede(profile) : "Ordered by overall ease until you set the dial."}
        </p>
      </header>

      {hub.advisory && (
        <p className="rounded-2xl bg-sea-soft px-4 py-3 text-sm">
          <span className="font-medium">US travel advisory, Level {hub.advisory.level}.</span> {hub.advisory.summary}{" "}
          <a href={hub.advisory.url} className="text-sea underline" target="_blank" rel="noreferrer">
            State Department page
          </a>
          , checked {hub.advisory.asOf}.
        </p>
      )}

      <section className="space-y-2">
        <h2 className="font-serif text-2xl">Why go</h2>
        <ul className="space-y-2">
          {hub.whyGo.map((reason) => (
            <li key={reason}>{reason}</li>
          ))}
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="font-serif text-2xl">Places, by ease for you</h2>
        <ol className="divide-y divide-line border-y border-line">
          {places.map((d) => {
            const ease = easeForYou(d, profile);
            const href = isPlaceSlug(d.slug) ? paths.place(d.slug) : paths.place("rome");
            return (
              <li key={d.slug} className="flex flex-wrap items-start justify-between gap-3 py-4">
                <div className="min-w-0 max-w-prose flex-1">
                  {isPlaceSlug(d.slug) ? (
                    <Link href={href} className="font-serif text-2xl underline-offset-4 hover:underline">
                      {d.name}
                    </Link>
                  ) : (
                    <h3 className="font-serif text-2xl">{d.name}</h3>
                  )}
                  <p className="mt-1 text-sm">{d.summary}</p>
                  <p className="mt-2 text-sm text-muted">{forYouNote(d, ready ? profile : null)}</p>
                  {!isPlaceSlug(d.slug) && <p className="mt-2 text-sm text-muted">Full guide coming soon.</p>}
                </div>
                {ease !== null ? (
                  <Gauge size="sm" value={ease} label={`${d.name} ease ${ease} of 5`} />
                ) : (
                  <p className="text-sm text-muted">No gauge yet</p>
                )}
              </li>
            );
          })}
        </ol>
      </section>
    </article>
  );
}
