"use client";

import { createContext, useCallback, useContext, useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ChatModelKey } from "@/lib/chatModels";
import { MONTHS_LONG } from "../../_shared/data";
import { useHome } from "../../_shared/prefs";
import { RichText } from "../../_shared/RichText";
import { MAX_FREE_TURNS, usePlannerChat } from "../../_shared/usePlannerChat";
import { lensContext, lensPhrase, WHO_PHRASE, type Lens } from "./fit";
import { LensSentence, useLens } from "./lens";
import { SignupForm } from "./SignupForm";

export interface AskPlace {
  name: string;
  full: boolean;
}

interface Ask {
  /** Opens the planner, optionally with a question already typed. */
  ask: (question?: string) => void;
}
const Ctx = createContext<Ask>({ ask: () => {} });
export const useAsk = () => useContext(Ctx);

/** A button that opens the planner from anywhere on a page. */
export function AskButton({ question, children, className }: { question?: string; children: React.ReactNode; className?: string }) {
  const { ask } = useAsk();
  return (
    <button type="button" onClick={() => ask(question)} className={className}>
      {children}
    </button>
  );
}

function fromPath(path: string, places: Record<string, AskPlace>): { slug: string; versus?: string } {
  const segs = path.split("/").filter(Boolean);
  if (segs[2] === "guides") {
    for (let i = segs.length - 1; i >= 3; i--) if (places[segs[i]]) return { slug: segs[i] };
  }
  if (segs[2] === "compare" && segs[3]) {
    const [a, b] = segs[3].split("-vs-");
    if (places[a] && places[b]) return { slug: a, versus: b };
  }
  return { slug: "europe" };
}

function startersFor(name: string, full: boolean, lens: Lens, versus?: string): string[] {
  if (versus) return [`Help me choose between ${name} and ${versus}`, `Which is easier, ${name} or ${versus}?`, `Which costs less for a week?`];
  if (!full) return [`Where in ${name} should we go first?`, `When is ${name} at its best?`, `Plan an easy first trip to ${name}`];
  const who = lens.who ? WHO_PHRASE[lens.who] : null;
  const month = lens.month !== null ? MONTHS_LONG[lens.month] : null;
  const first = who && month ? `Is ${name} a good idea for ${who} in ${month}?` : who ? `Is ${name} a good idea for ${who}?` : month ? `What is ${name} like in ${month}?` : `Is ${name} right for our trip?`;
  const second =
    lens.who === "young-kids"
      ? `What's easy to do in ${name} with young kids?`
      : lens.who === "limited-mobility"
        ? `How do we get around ${name} step-free?`
        : lens.who === "budget"
          ? `How do we keep ${name} cheap?`
          : `Where should we stay in ${name}?`;
  return [first, second, "What should we book ahead?"];
}

const pill = "rounded-full border border-l-edge bg-l-card px-3.5 py-2 text-left text-sm hover:border-l-ink";

function Panel({ slug, place, versus, seed, onClose }: { slug: string; place: AskPlace; versus?: AskPlace; seed: string; onClose: () => void }) {
  const { lens } = useLens();
  const home = useHome();
  const chat = usePlannerChat(slug, "c2");
  const [input, setInput] = useState(seed);
  const [editing, setEditing] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const titleId = useId();

  useEffect(() => setInput(seed), [seed]);
  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "nearest" });
  }, [chat.msgs]);

  const context = `${lensContext(lens, home.city, home.code)}${versus ? ` I'm choosing between ${place.name} and ${versus.name}.` : ""}`;
  const submit = (text: string) => {
    if (!text.trim() || chat.busy) return;
    chat.send(text, context);
    setInput("");
  };
  const phrase = lensPhrase(lens);
  const starters = startersFor(place.name, place.full, lens, versus?.name);

  return (
    <div className="flex h-full min-h-0 flex-col" aria-labelledby={titleId}>
      <header className="flex items-start justify-between gap-3 border-b border-l-line px-5 pt-4 pb-3">
        <div className="min-w-0">
          <h2 id={titleId} className="font-l-display text-[1.35rem] leading-tight font-bold tracking-[-0.015em]">
            Ask about {place.name}
            {versus ? ` and ${versus.name}` : ""}
          </h2>
          <p className="mt-1 text-[13px] text-l-muted">
            Asking as <span className="font-semibold text-l-ink">{phrase || "anyone"}</span>, from {home.city}.{" "}
            <button type="button" aria-expanded={editing} onClick={() => setEditing((v) => !v)} className="font-semibold text-l-ink underline underline-offset-2">
              {editing ? "Done" : "Change"}
            </button>
          </p>
        </div>
        <button type="button" onClick={onClose} aria-label="Close the planner" className="-mr-1.5 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full hover:bg-l-bg">
          <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
            <path d="M3 3l10 10M13 3L3 13" strokeLinecap="round" />
          </svg>
        </button>
      </header>
      {editing && (
        <div className="border-b border-l-line bg-l-bg px-5 py-4">
          <LensSentence className="text-[1.2rem]" />
        </div>
      )}

      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-4">
        {chat.msgs.length === 0 && !chat.gated && (
          <div className="space-y-4">
            <p className="text-[15px] text-l-muted">
              The planner has read {versus ? "both guides" : `the ${place.name} guide`} and knows your lens, so you don&apos;t need to explain who&apos;s going. Your first
              conversation is free.
            </p>
            <ul className="flex flex-col items-start gap-2">
              {starters.map((s) => (
                <li key={s}>
                  <button type="button" className={pill} onClick={() => submit(s)}>
                    {s}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
        <div role="log" aria-live="polite" className="space-y-4">
          {chat.msgs.map((m, i) =>
            m.role === "user" ? (
              <div key={i} className="ml-8">
                <p className="ml-auto w-fit max-w-full rounded-2xl rounded-br-md bg-l-ink px-4 py-2.5 text-[15px] text-white">{m.content}</p>
                {m.context && <p className="mt-1 text-right text-xs text-l-muted">Sent with your lens: {m.context.replace(/^About my trip: /, "")}</p>}
              </div>
            ) : (
              <div key={i} className="mr-4">
                <p className="mb-1 text-xs font-semibold text-l-muted">Planner{m.model ? ` · ${chat.models[m.model].label}` : ""}</p>
                {m.content ? (
                  <RichText text={m.content} className="space-y-2.5 rounded-2xl rounded-bl-md bg-l-bg px-4 py-3 text-[15px] leading-relaxed [&_ol]:list-decimal [&_ol]:pl-5 [&_ul]:list-disc [&_ul]:pl-5" />
                ) : (
                  <p className="w-fit rounded-2xl rounded-bl-md bg-l-bg px-4 py-3 text-[15px] text-l-muted">Reading the guide…</p>
                )}
              </div>
            ),
          )}
        </div>
        {chat.gated && (
          <div className={`rounded-2xl bg-l-r5s p-5 ${chat.msgs.length ? "mt-5" : ""}`}>
            <p className="font-l-display text-[1.6rem] leading-[1.1] font-bold tracking-[-0.02em]">Save your lens, and keep asking.</p>
            <p className="mt-2 text-[15px]">
              Your first conversation is free. A free account keeps who&apos;s going, when, and what the planner told you, on every device.
            </p>
            <div className="mt-4">
              <SignupForm />
            </div>
            <p className="mt-3 text-sm">
              <Link href="/concepts/2/signup?mode=login" className="font-semibold underline underline-offset-2">
                I already have an account
              </Link>
            </p>
          </div>
        )}
        <div ref={endRef} />
      </div>

      {!chat.gated && (
        <form
          className="border-t border-l-line px-5 pt-3 pb-[max(0.875rem,env(safe-area-inset-bottom))]"
          onSubmit={(e) => {
            e.preventDefault();
            submit(input);
          }}
        >
          <div className="flex items-end gap-2">
            <label htmlFor="lens-ask" className="sr-only">
              Your question about {place.name}
            </label>
            <textarea
              id="lens-ask"
              rows={1}
              value={input}
              maxLength={1000}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  submit(input);
                }
              }}
              placeholder={`Ask about ${place.name}`}
              className="max-h-32 min-h-11 min-w-0 flex-1 resize-none rounded-2xl border border-l-edge bg-l-card px-4 py-2.5 text-base [field-sizing:content] placeholder:text-l-muted"
            />
            <button
              type="submit"
              disabled={chat.busy || !input.trim()}
              aria-label="Send"
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-l-ink text-white disabled:bg-l-line disabled:text-l-muted"
            >
              <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
                <path d="M8 13V3M3.5 7.5L8 3l4.5 4.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>
          <div className="mt-2 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-xs text-l-muted">
            <label className="inline-flex items-center gap-1.5">
              Model
              <select value={chat.model} onChange={(e) => chat.setModel(e.target.value as ChatModelKey)} className="rounded-md border border-l-line bg-l-card px-1.5 py-1 text-l-ink">
                {(Object.keys(chat.models) as ChatModelKey[]).map((k) => (
                  <option key={k} value={k}>
                    {chat.models[k].label}
                  </option>
                ))}
              </select>
            </label>
            <span>
              First conversation free · {chat.userTurns} of {MAX_FREE_TURNS} questions
            </span>
          </div>
        </form>
      )}
    </div>
  );
}

/**
 * Lives in the layout, so the planner and its conversation stay put while the
 * traveler moves between pages. The place comes from the URL.
 */
export function AskProvider({ places, children }: { places: Record<string, AskPlace>; children: React.ReactNode }) {
  const path = usePathname();
  const { lens } = useLens();
  const { slug, versus } = fromPath(path, places);
  const place = places[slug] ?? { name: "Europe", full: false };
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [seed, setSeed] = useState("");

  const ask = useCallback((question?: string) => {
    if (question) setSeed(question);
    setOpen(true); // pragma: allowlist secret
  }, []);

  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    if (q.get("q")) setSeed(q.get("q")!);
    if (q.get("chat") === "open" || q.get("gate") === "1" || q.get("q")) setOpen(true); // pragma: allowlist secret
  }, []);

  useEffect(() => {
    const el = dialog.current;
    if (!el) return;
    if (open && !el.open) el.showModal();
    if (!open && el.open) el.close();
    document.documentElement.style.overflow = open ? "hidden" : "";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [open]);

  const phrase = lensPhrase(lens);

  return (
    <Ctx.Provider value={{ ask }}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 flex justify-center px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:justify-end sm:px-6 sm:pb-6">
        <button
          type="button"
          onClick={() => ask()}
          aria-haspopup="dialog"
          className="pointer-events-auto flex w-full max-w-md items-center gap-3 rounded-full bg-l-ink py-2 pr-2 pl-5 text-left text-white shadow-[0_8px_30px_rgb(15_31_29/0.28)] sm:w-auto"
        >
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[15px] font-semibold">Ask about {place.name}</span>
            <span className="block truncate text-xs text-white/75">{phrase ? `As ${phrase}` : "The planner has read this guide"}</span>
          </span>
          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-l-ink" aria-hidden>
            <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M8 13V3M3.5 7.5L8 3l4.5 4.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
        </button>
      </div>
      <dialog
        ref={dialog}
        onClose={() => setOpen(false)}
        onClick={(e) => {
          if (e.target === e.currentTarget) setOpen(false);
        }}
        className="fixed inset-auto right-0 bottom-0 left-0 m-0 h-[88dvh] max-h-none w-full max-w-none rounded-t-3xl bg-l-card font-l-sans text-l-ink backdrop:bg-l-ink/45 sm:top-0 sm:left-auto sm:h-dvh sm:w-[27rem] sm:rounded-none sm:rounded-l-3xl"
      >
        {open && <Panel slug={slug} place={place} versus={versus ? places[versus] : undefined} seed={seed} onClose={() => setOpen(false)} />}
      </dialog>
    </Ctx.Provider>
  );
}
