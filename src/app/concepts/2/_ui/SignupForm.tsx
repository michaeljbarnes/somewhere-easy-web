"use client";

import { useId, useState } from "react";

/** Accounts are not wired up yet (same as the live /signup). The form says so instead of pretending. */
export function SignupForm() {
  const id = useId();
  const [sent, setSent] = useState(false);
  return (
    <form
      className="space-y-2.5"
      onSubmit={(e) => {
        e.preventDefault();
        setSent(true); // pragma: allowlist secret
      }}
    >
      <label htmlFor={id} className="block text-sm font-semibold">
        Email
      </label>
      <input
        id={id}
        type="email"
        required
        autoComplete="email"
        placeholder="you@example.com"
        className="block w-full rounded-xl border border-l-edge bg-l-card px-4 py-3 text-base placeholder:text-l-muted"
      />
      <button type="submit" className="block w-full rounded-full bg-l-ink px-5 py-3 text-[15px] font-semibold text-white hover:bg-l-r5">
        Create my free account
      </button>
      <p role="status" className="text-[13px] text-l-muted">
        {sent ? "Accounts aren't switched on in this preview, so nothing was sent. This is where your lens would be saved." : "Free. No card needed."}
      </p>
    </form>
  );
}
