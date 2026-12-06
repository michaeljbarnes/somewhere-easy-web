"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { button, field, label as labelType } from "./kit";

export interface PickOption {
  value: string;
  label: string;
  group?: string;
}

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
    <label className="block min-w-0 flex-1">
      <span className={`${labelType} mb-1.5 block text-soft`}>{label}</span>
      <select className={field} value={value} onChange={(e) => onChange(e.target.value)}>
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
      className="flex max-w-[46rem] flex-col gap-4 sm:flex-row sm:items-end"
      onSubmit={(e) => {
        e.preventDefault();
        if (!same) router.push(`${base}/${a}-vs-${b}`);
      }}
    >
      <Select label={`First ${noun}`} value={a} onChange={setA} options={options} />
      <Select label={`Second ${noun}`} value={b} onChange={setB} options={options} />
      <button type="submit" disabled={same} className={`${button} disabled:opacity-60`}>
        Compare
      </button>
    </form>
  );
}
