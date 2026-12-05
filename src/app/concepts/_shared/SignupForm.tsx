"use client";

import { useId, useState } from "react";

export interface SignupSkin {
  label: string;
  row: string;
  input: string;
  button: string;
  status: string;
}

/**
 * The sign-up form, the same in every direction apart from its looks. Accounts
 * are not wired up yet (same as the live /signup), and the form says so instead
 * of pretending.
 */
export function SignupForm({ skin, cta = "Create my free account" }: { skin: SignupSkin; cta?: string }) {
  const id = useId();
  const [sent, setSent] = useState(false);
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        setSent(true); // pragma: allowlist secret
      }}
    >
      <label htmlFor={id} className={skin.label}>
        Email
      </label>
      <div className={skin.row}>
        <input id={id} type="email" required autoComplete="email" placeholder="you@example.com" className={skin.input} />
        <button type="submit" className={skin.button}>
          {cta}
        </button>
      </div>
      <p role="status" className={skin.status}>
        {sent ? "Accounts aren't switched on in this preview, so nothing was sent." : "Free. No card needed."}
      </p>
    </form>
  );
}
