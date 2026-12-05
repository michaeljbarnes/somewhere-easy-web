"use client";

import { useId, useState } from "react";
import { Arrow } from "./kit";

/** Accounts are not wired up yet (same as the live /signup). The form says so instead of pretending. */
export function SignupForm({ cta = "Create my free account" }: { cta?: string }) {
  const id = useId();
  const [sent, setSent] = useState(false);
  return (
    <form
      className="space-y-3"
      onSubmit={(e) => {
        e.preventDefault();
        setSent(true); // pragma: allowlist secret
      }}
    >
      <label htmlFor={id} className="block text-sm font-medium">
        Email
      </label>
      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          id={id}
          type="email"
          required
          autoComplete="email"
          placeholder="you@example.com"
          className="min-w-0 flex-1 rounded-full border border-b-edge bg-b-paper px-4 py-3 text-base placeholder:text-b-muted"
        />
        <button type="submit" className="inline-flex items-center justify-center gap-2 rounded-full bg-b-pen px-5 py-3 text-[15px] font-medium text-white hover:bg-b-ink">
          {cta} <Arrow />
        </button>
      </div>
      <p role="status" className="text-sm text-b-muted">
        {sent
          ? "Accounts aren't switched on in this preview, so nothing was sent. This is where your brief would be saved."
          : "Free. No card needed."}
      </p>
    </form>
  );
}
