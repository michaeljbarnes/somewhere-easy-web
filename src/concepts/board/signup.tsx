"use client";

import Link from "next/link";
import { useState } from "react";
import { YES, city, isPlaceSlug } from "@/concepts/shared/facts";
import { conceptPaths } from "@/concepts/shared/paths";
import { draftLines, useDraft } from "@/concepts/board/draft";

const paths = conceptPaths(3);

export function BoardSignup({ place }: { place: string }) {
  const slug = isPlaceSlug(place) ? place : "rome";
  const { draft } = useDraft();
  const name = draft.place ? city(draft.place).name : city(slug).name;
  const lines = draftLines(draft, draft.place ? name : undefined);
  const [done, setDone] = useState(false);

  return (
    <div className="mx-auto max-w-md space-y-5">
      <header className="space-y-2">
        <p className="text-xs tracking-[0.14em] text-muted uppercase">Free account</p>
        <h1 className="text-4xl leading-tight">Save the {name} draft</h1>
        <p className="text-muted">This is the moment the trip leaves the page. A free account keeps the decisions and the planner thread.</p>
      </header>
      <ul className="rounded-3xl border border-line bg-card p-4 text-sm">
        {lines.length === 0 ? <li>No decisions yet. You can still leave an email for the preview.</li> : lines.map((line) => <li key={line}>{line}</li>)}
      </ul>
      {done ? (
        <p className="rounded-2xl bg-sea-soft px-4 py-3 text-sm">
          Accounts are not open in this preview, so nothing was sent. The draft remains on this device.
        </p>
      ) : (
        <form
          className="space-y-3"
          onSubmit={(e) => {
            e.preventDefault();
            setDone(YES);
          }}
        >
          <label htmlFor="board-email" className="block space-y-1 text-sm">
            <span>Email</span>
            <input id="board-email" type="email" required autoComplete="email" className="w-full rounded-xl border border-line bg-card px-3 py-2" />
          </label>
          <button type="submit" className="w-full rounded-full bg-sea px-4 py-3 font-medium text-white">
            Create the free account
          </button>
          <p className="text-xs text-muted">No card. Sign-in is the next build.</p>
        </form>
      )}
      <p className="text-sm">
        <Link href={paths.chat(draft.place ?? slug)} className="underline">
          Back to the planner
        </Link>
      </p>
    </div>
  );
}
