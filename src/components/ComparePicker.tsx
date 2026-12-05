"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export interface PickOption {
  value: string;
  label: string;
  group?: string;
}

const selectCls =
  "w-full min-w-0 rounded-lg border border-line bg-card px-3 py-2.5 text-base text-ink focus:outline-2 focus:outline-sea sm:text-sm";

function Select({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: PickOption[];
}) {
  const groups = [...new Set(options.map((o) => o.group ?? ""))];
  return (
    <label className="block min-w-0 flex-1 space-y-1 text-sm">
      <span className="text-muted">{label}</span>
      <select className={selectCls} value={value} onChange={(e) => onChange(e.target.value)}>
        {groups.map((g) =>
          g ? (
            <optgroup key={g} label={g}>
              {options
                .filter((o) => o.group === g)
                .map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
            </optgroup>
          ) : (
            options
              .filter((o) => !o.group)
              .map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))
          ),
        )}
      </select>
    </label>
  );
}

/** Two dropdowns and a Compare button that opens the pair's page. */
export function ComparePicker({
  options,
  base,
  initialA,
  initialB,
  noun,
}: {
  options: PickOption[];
  base: string;
  initialA?: string;
  initialB?: string;
  noun: string;
}) {
  const router = useRouter();
  const [a, setA] = useState(initialA ?? options[0]?.value ?? "");
  const [b, setB] = useState(initialB ?? options.find((o) => o.value !== (initialA ?? options[0]?.value))?.value ?? "");
  const same = a === b;
  return (
    <form
      className="flex flex-col gap-3 rounded-xl border border-line bg-card p-4 sm:flex-row sm:items-end"
      onSubmit={(e) => {
        e.preventDefault();
        if (!same) router.push(`${base}/${a}-vs-${b}`);
      }}
    >
      <Select label={`First ${noun}`} value={a} onChange={setA} options={options} />
      <span className="hidden pb-2.5 text-center font-serif text-muted sm:block">vs</span>
      <Select label={`Second ${noun}`} value={b} onChange={setB} options={options} />
      <button
        type="submit"
        disabled={same}
        className="rounded-full bg-sea px-5 py-2.5 font-medium text-white disabled:opacity-50"
      >
        Compare
      </button>
    </form>
  );
}
