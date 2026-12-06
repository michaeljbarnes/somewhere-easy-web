"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { stateQuery } from "@/lib/listings/query";
import type { GoodFor, ListingSort, PriceLevel } from "@/lib/listings/types";
import { button, buttonQuiet, h3, tapLink } from "../styles";

// The filter form, twice over. Both are plain GET forms, so they work without
// JavaScript; with it, the sidebar applies each choice as it is made, and the
// phone sheet counts the results before you commit to them.

/** The tidy query string for what is ticked in a form: "type=museum,church&area=monti". */
function formQuery(form: HTMLFormElement): string {
  const data = new FormData(form);
  const all = (key: string) => data.getAll(key).map(String).filter(Boolean);
  return stateQuery({
    types: all("type"),
    areas: all("area"),
    price: all("price").map(Number) as PriceLevel[],
    goodFor: all("for") as GoodFor[],
    free: data.has("free"),
    open: data.has("open"),
    month: Number(data.get("month")) || 0,
    sort: (data.get("sort") as ListingSort | null) ?? "picks",
    view: data.get("view") === "map" ? "map" : "list",
  });
}

/** Put the form's boxes back in step with the address, after a link (a chip, "Clear all", the back button) changed the filters. */
function useInStep(form: React.RefObject<HTMLFormElement | null>, query: string) {
  useEffect(() => {
    if (!form.current || formQuery(form.current) === query) return;
    const want = new URLSearchParams(query);
    const has = (key: string, value: string) => (want.get(key) ?? "").split(",").includes(value);
    for (const el of Array.from(form.current.elements)) {
      if (el instanceof HTMLInputElement && el.type === "checkbox") el.checked = has(el.name, el.value);
      if (el instanceof HTMLSelectElement) el.value = want.get(el.name) ?? "";
    }
  }, [form, query]);
}

interface FormProps {
  /** The browse page's path, without a query. */
  path: string;
  /** The filters in the address right now, as a query string. */
  query: string;
  children: ReactNode;
}

/** The sidebar on a wide screen. Each choice applies as soon as it is made. */
export function FilterForm({ path, query, children }: FormProps) {
  const router = useRouter();
  const form = useRef<HTMLFormElement>(null);
  useInStep(form, query);
  const apply = () => {
    if (!form.current) return;
    const q = formQuery(form.current);
    router.push(q ? `${path}?${q}` : path, { scroll: false });
  };
  return (
    <form
      ref={form}
      method="get"
      action={path}
      onChange={apply}
      onSubmit={(e) => {
        e.preventDefault();
        apply();
      }}
    >
      {children}
      <noscript>
        <button type="submit" className={`${button} mt-2 w-full`}>
          Apply filters
        </button>
      </noscript>
    </form>
  );
}

/** On a phone: a button that opens the filters in a sheet from the bottom, with one button to show the results. */
export function FilterSheet({
  path,
  query,
  children,
  on,
  total,
  noun,
  clearHref,
  countUrl,
}: FormProps & {
  /** How many filters are switched on. */
  on: number;
  total: number;
  /** What is being counted, as one and many: ["place to eat", "places to eat"]. */
  noun: [string, string];
  clearHref: string;
  /** The address that counts results for a set of filters. The filters are added to it. */
  countUrl: string;
}) {
  const router = useRouter();
  const sheet = useRef<HTMLDialogElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const [count, setCount] = useState(total);
  const asked = useRef(0);
  useInStep(form, query);
  useEffect(() => setCount(total), [total, query]);

  const recount = () => {
    if (!form.current) return;
    const mine = ++asked.current;
    const q = formQuery(form.current);
    fetch(`${countUrl}${q ? `&${q}` : ""}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data: { total?: number } | null) => {
        if (data && typeof data.total === "number" && mine === asked.current) setCount(data.total);
      })
      .catch(() => {});
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!form.current) return;
    const q = formQuery(form.current);
    sheet.current?.close();
    router.push(q ? `${path}?${q}` : path);
  };

  return (
    <>
      <a
        href="#filters"
        className={`${buttonQuiet} lg:hidden`}
        onClick={(e) => {
          if (!sheet.current?.showModal) return;
          e.preventDefault();
          sheet.current.showModal();
        }}
      >
        Filters{on > 0 && ` (${on})`}
      </a>
      <dialog
        ref={sheet}
        aria-labelledby="sheet-title"
        className="top-auto bottom-0 m-0 max-h-[88dvh] w-full max-w-full flex-col border-t-[1.5px] border-ink bg-land p-0 text-ink backdrop:bg-ink/50 open:flex"
        onClick={(e) => e.target === sheet.current && sheet.current.close()}
      >
        <div className="flex items-center justify-between gap-4 border-b-[1.5px] border-ink px-4 py-1.5">
          <h2 id="sheet-title" className={h3}>
            Filters
          </h2>
          <div className="flex items-center gap-4">
            {on > 0 && (
              <Link href={clearHref} className={`${tapLink} text-base`} onClick={() => sheet.current?.close()}>
                Clear all
              </Link>
            )}
            <button type="button" aria-label="Close filters" className="-mr-2 grid size-11 place-items-center text-[1.75rem] leading-none hover:bg-sun" onClick={() => sheet.current?.close()}>
              <span aria-hidden>×</span>
            </button>
          </div>
        </div>
        <form ref={form} method="get" action={path} onChange={recount} onSubmit={submit} className="flex min-h-0 flex-1 flex-col">
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-4">{children}</div>
          <div className="border-t-[1.5px] border-ink p-3">
            <button type="submit" className={`${button} w-full`} aria-live="polite">
              Show {count} {count === 1 ? noun[0] : noun[1]}
            </button>
          </div>
        </form>
      </dialog>
    </>
  );
}
