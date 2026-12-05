"use client";

import Link from "next/link";
import { useState } from "react";
import { YES, city, isPlaceSlug } from "@/concepts/shared/facts";
import { conceptPaths } from "@/concepts/shared/paths";

const paths = conceptPaths(2);

export function AlmanacSignup({ place }: { place: string }) {
  const slug = isPlaceSlug(place) ? place : "rome";
  const d = city(slug);
  const [done, setDone] = useState(false);

  return (
    <div className="mx-auto max-w-md space-y-6">
      <p className="font-sans text-xs tracking-[0.16em] text-muted uppercase">Colophon</p>
      <h1 className="text-4xl leading-tight">Keep the {d.name} letters</h1>
      <p className="leading-relaxed text-muted">
        The first note is free. An account is how the thread stays, and how a later letter finds you.
      </p>
      {done ? (
        <p className="border-t border-line pt-4 text-sm leading-relaxed">
          Accounts are not open in this preview, so nothing was sent. This is the page where the correspondence would be bound to you.
        </p>
      ) : (
        <form
          className="space-y-3"
          onSubmit={(e) => {
            e.preventDefault();
            setDone(YES);
          }}
        >
          <label htmlFor="alma-email" className="block space-y-1 font-sans text-sm">
            <span>Email</span>
            <input id="alma-email" type="email" required autoComplete="email" className="w-full border border-line bg-card px-3 py-2" />
          </label>
          <button type="submit" className="font-sans w-full bg-sea px-4 py-3 text-sm text-white">
            Continue
          </button>
          <p className="font-sans text-xs text-muted">No card. Sign-in arrives in a later edition.</p>
        </form>
      )}
      <p>
        <Link href={paths.chat(slug)} className="font-sans text-sm text-sea underline">
          Return to the letter
        </Link>
      </p>
    </div>
  );
}
