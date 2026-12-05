"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { conceptComparePath } from "../shared";

export function C1PairSwitcher({
  options,
  initialA,
  initialB,
}: {
  options: { slug: string; name: string }[];
  initialA: string;
  initialB: string;
}) {
  const router = useRouter();
  const [a, setA] = useState(initialA);
  const [b, setB] = useState(initialB);

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (a && b && a !== b) router.push(conceptComparePath(1, a, b));
      }}
      className="flex flex-wrap items-end gap-2 border border-[var(--c1-rule)] bg-[var(--c1-surface)] p-3.5"
    >
      <label className="min-w-0 flex-1 space-y-1">
        <span className="c1-mono block text-[10px] uppercase tracking-wider text-[var(--c1-muted)]">First city</span>
        <select
          value={a}
          onChange={(e) => setA(e.target.value)}
          className="w-full border border-[var(--c1-rule-strong)] bg-[var(--c1-bg)] px-2.5 py-1.5 text-sm"
        >
          {options.map((o) => (
            <option key={o.slug} value={o.slug}>
              {o.name}
            </option>
          ))}
        </select>
      </label>
      <span className="c1-mono pb-2 text-xs text-[var(--c1-muted)]">vs</span>
      <label className="min-w-0 flex-1 space-y-1">
        <span className="c1-mono block text-[10px] uppercase tracking-wider text-[var(--c1-muted)]">Second city</span>
        <select
          value={b}
          onChange={(e) => setB(e.target.value)}
          className="w-full border border-[var(--c1-rule-strong)] bg-[var(--c1-bg)] px-2.5 py-1.5 text-sm"
        >
          {options.map((o) => (
            <option key={o.slug} value={o.slug}>
              {o.name}
            </option>
          ))}
        </select>
      </label>
      <button
        type="submit"
        disabled={a === b}
        className="bg-[var(--c1-ink)] px-4 py-1.5 text-sm font-medium text-white hover:bg-[var(--c1-accent)] disabled:opacity-40"
      >
        Compare
      </button>
    </form>
  );
}
