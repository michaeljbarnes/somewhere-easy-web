"use client";

import { useId, useState } from "react";

/** Accounts are not wired up yet (same as the live /signup). The form says so instead of pretending. */
export function SignupForm() {
  const id = useId();
  const [sent, setSent] = useState(false);
  return (
    <form
      className="max-w-[30rem] space-y-2"
      onSubmit={(e) => {
        e.preventDefault();
        setSent(true); // pragma: allowlist secret
      }}
    >
      <label htmlFor={id} className="block text-sm font-bold">
        Email
      </label>
      <div className="flex flex-col gap-2 sm:flex-row">
        <input id={id} type="email" required autoComplete="email" placeholder="you@example.com" className="min-h-12 min-w-0 flex-1 border-2 border-t-ink bg-t-bg px-3 text-base placeholder:text-t-muted" />
        <button type="submit" className="min-h-12 bg-t-ink px-5 text-[15px] font-bold text-white hover:bg-t-muted">
          Create my free account
        </button>
      </div>
      <p role="status" className="text-[13px] text-t-muted">
        {sent ? "Accounts aren't switched on in this preview, so nothing was sent. This is where your trip would be saved." : "Free. No card needed."}
      </p>
    </form>
  );
}
