"use client";

import { useId, useState } from "react";
import { button, field, label, small } from "./kit";

/**
 * The sign-up form. Accounts are not wired up yet, and the form says so
 * instead of pretending.
 */
export function SignupForm({ cta = "Create my free account" }: { cta?: string }) {
  const id = useId();
  const [sent, setSent] = useState(false);
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        setSent(true); // pragma: allowlist secret
      }}
    >
      <label htmlFor={id} className={`${label} font-bold`}>
        Email
      </label>
      <input id={id} type="email" required autoComplete="email" placeholder="you@example.com" className={`${field} mt-1.5`} />
      <button type="submit" className={`${button} mt-3 w-full`}>
        {cta}
      </button>
      <p role="status" className={sent ? "mt-3 text-base leading-snug font-semibold" : `${small} mt-3`}>
        {sent ? "Accounts aren't switched on in this preview, so nothing was sent." : "Free. No card needed."}
      </p>
    </form>
  );
}
