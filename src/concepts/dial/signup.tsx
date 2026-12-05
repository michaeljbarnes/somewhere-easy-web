"use client";

import Link from "next/link";
import { useState } from "react";
import { YES, city, isPlaceSlug } from "@/concepts/shared/facts";
import { conceptPaths } from "@/concepts/shared/paths";
import { useDial } from "@/concepts/dial/profile";
import { hassleMeta, partyMeta } from "@/concepts/dial/score";

const paths = conceptPaths(1);

export function DialSignup({ place }: { place: string }) {
  const slug = isPlaceSlug(place) ? place : "rome";
  const d = city(slug);
  const { profile } = useDial();
  const [done, setDone] = useState(false);

  return (
    <div className="mx-auto max-w-md space-y-6">
      <div className="space-y-2">
        <p className="text-xs tracking-[0.16em] text-muted uppercase">Free account</p>
        <h1 className="font-serif text-4xl leading-tight">Save the dial for {d.name}</h1>
        <p className="text-muted">
          The first chat is free. An account is how the setting, and the next conversation, stay with you.
        </p>
      </div>

      <div className="rounded-2xl border border-line bg-card px-4 py-3 text-sm">
        {profile ? (
          <p>
            Setting to save: {partyMeta(profile.party).label}. {hassleMeta(profile.hassle).label}.
          </p>
        ) : (
          <p>No ease setting yet. You can still leave an email for the preview.</p>
        )}
      </div>

      {done ? (
        <p className="rounded-2xl bg-sea-soft px-4 py-3 text-sm">
          Accounts are not open in this preview, so nothing was sent. This is the screen where the setting would be kept.
        </p>
      ) : (
        <form
          className="space-y-3"
          onSubmit={(e) => {
            e.preventDefault();
            setDone(YES);
          }}
        >
          <label className="block space-y-1 text-sm" htmlFor="dial-email">
            <span>Email</span>
            <input
              id="dial-email"
              type="email"
              required
              autoComplete="email"
              className="w-full rounded-xl border border-line bg-card px-3 py-2"
              placeholder="you@example.com"
            />
          </label>
          <button type="submit" className="w-full rounded-full bg-sea px-4 py-3 font-medium text-white">
            Continue
          </button>
          <p className="text-xs text-muted">No card. Sign-in is the next build, not this one.</p>
        </form>
      )}

      <p className="text-sm">
        <Link href={paths.chat(slug)} className="text-sea underline">
          Back to the planner
        </Link>
      </p>
    </div>
  );
}
