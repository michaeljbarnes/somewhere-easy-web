"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { CHAT_MODELS, type ChatModelKey } from "@/lib/chatModels";
import { usePrefs } from "@/components/Prefs";
import { conceptSignupPath } from "../shared";
import { useConceptChat } from "../useConceptChat";

interface Props {
  destinationSlug: string;
  destinationName: string;
  stepTitle: string;
  starters: string[];
  visitedSteps?: string[];
}

/**
 * Concept 3's signature Direct Concierge Input Bar:
 * Instead of an opaque "Chat" button, a serene command-style input bar sits at the bottom center
 * so a reader can ask the planner to build an itinerary, narrow choices, or list bookings directly.
 */
export function C3ConciergeDock({ destinationSlug, destinationName, stepTitle, starters, visitedSteps = [] }: Props) {
  const [modalState, setModalState] = useState<"closed" | "open">("closed");
  const open = modalState === "open";
  const [barText, setBarText] = useState("");
  const { airport, currency } = usePrefs();
  const endRef = useRef<HTMLDivElement>(null);

  const chat = useConceptChat({
    destinationSlug,
    contextNote: `Atlas Folio step: ${stepTitle} (${destinationName}), flying from ${airport}${currency ? `, currency ${currency}` : ""}`,
    storageKey: "se_c3_free_chat",
  });

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "nearest" });
  }, [chat.msgs.length]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setModalState("closed");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  function launchWith(text?: string) {
    setModalState("open");
    if (text && text.trim()) {
      chat.send(text.trim());
      setBarText("");
    }
  }

  return (
    <>
      {/* Direct Bottom Concierge Bar */}
      {!open && (
        <div className="fixed inset-x-3 bottom-3 z-30 mx-auto max-w-2xl sm:bottom-5">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              launchWith(barText || starters[0]);
            }}
            className="flex items-center gap-2 rounded-full border border-[var(--c3-border-strong)] bg-[var(--c3-surface)]/95 p-1.5 pl-4 shadow-xl backdrop-blur"
          >
            <label htmlFor="c3-dock-input" className="sr-only">
              Ask the planner about {destinationName}
            </label>
            <span className="hidden h-2 w-2 shrink-0 rounded-full bg-[var(--c3-accent)] min-[380px]:block" aria-hidden />
            <input
              id="c3-dock-input"
              value={barText}
              onChange={(e) => setBarText(e.target.value)}
              placeholder={`Ask about ${destinationName}…`}
              className="min-w-0 flex-1 bg-transparent py-1.5 text-base text-[var(--c3-ink)] placeholder:text-[var(--c3-muted)] focus:outline-none sm:text-sm"
            />
            <button
              type="button"
              onClick={() => setModalState("open")}
              className="c3-mono hidden shrink-0 rounded-full px-2.5 py-1.5 text-[11px] text-[var(--c3-muted)] hover:text-[var(--c3-ink)] sm:inline-block"
            >
              {chat.msgs.length > 0 ? `${chat.msgs.length} msgs` : "1st chat free"}
            </button>
            <button
              type="submit"
              className="shrink-0 rounded-full bg-[var(--c3-accent)] px-4 py-2 text-xs font-medium text-white hover:bg-[var(--c3-accent-hover)]"
            >
              Ask
            </button>
          </form>
        </div>
      )}

      {/* Calm Full-Focus Planner Folio Modal */}
      {open && (
        <div
          className="fixed inset-0 z-40 flex items-end justify-center bg-black/45 p-0 backdrop-blur-xs sm:items-center sm:p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setModalState("closed");
          }}
        >
          <div
            role="dialog"
            aria-modal
            aria-label={`Atlas planner for ${destinationName}`}
            className="flex h-[88dvh] w-full max-w-2xl flex-col overflow-hidden rounded-t-2xl border border-[var(--c3-border-strong)] bg-[var(--c3-surface)] shadow-2xl sm:h-[620px] sm:rounded-2xl"
          >
            {/* Modal Header */}
            <div className="border-b border-[var(--c3-border)] bg-[var(--c3-bg)] px-5 py-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="c3-mono text-[10px] uppercase tracking-widest text-[var(--c3-accent)]">
                    Atlas Planner · {stepTitle}
                  </div>
                  <h2 className="c3-serif text-2xl font-medium text-[var(--c3-ink)]">{destinationName}</h2>
                </div>
                <button
                  type="button"
                  onClick={() => setModalState("closed")}
                  aria-label="Close planner"
                  className="rounded-full border border-[var(--c3-border-strong)] bg-[var(--c3-surface)] px-3 py-1 text-xs text-[var(--c3-ink)] hover:border-[var(--c3-accent)]"
                >
                  Close
                </button>
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                <div className="flex gap-1.5" role="radiogroup" aria-label="Planner model">
                  {(Object.keys(CHAT_MODELS) as ChatModelKey[]).map((k) => (
                    <button
                      key={k}
                      type="button"
                      role="radio"
                      aria-checked={chat.model === k}
                      onClick={() => chat.setModel(k)}
                      className={`c3-mono rounded-full px-2.5 py-0.5 text-[11px] ${
                        chat.model === k
                          ? "bg-[var(--c3-accent)] text-white"
                          : "border border-[var(--c3-border)] bg-[var(--c3-surface)] text-[var(--c3-muted)]"
                      }`}
                    >
                      {CHAT_MODELS[k].label}
                    </button>
                  ))}
                </div>
                {!chat.gated && (
                  <button
                    type="button"
                    onClick={chat.triggerGate}
                    className="c3-mono text-[11px] text-[var(--c3-accent)] underline"
                  >
                    Preview save-folio gate
                  </button>
                )}
              </div>
            </div>

            {chat.gated ? (
              <div className="flex flex-1 flex-col justify-between overflow-y-auto p-6">
                <div className="space-y-4">
                  <div className="c3-mono text-[11px] uppercase tracking-widest text-[var(--c3-brass)]">
                    Keep your planning trail
                  </div>
                  <h3 className="c3-serif text-3xl font-medium leading-tight text-[var(--c3-ink)]">
                    Save this {destinationName} folio with a free account
                  </h3>
                  <p className="text-sm leading-relaxed text-[var(--c3-muted)]">
                    Your first conversation is free. Sign up with your email to carry this chat into your next trip
                    decision, compare cities, and optionally pass your finished folio to a Riva advisor to book.
                  </p>

                  {visitedSteps.length > 0 && (
                    <div className="rounded-xl border border-[var(--c3-border)] bg-[var(--c3-bg)] p-4">
                      <div className="c3-mono text-[10px] uppercase tracking-wider text-[var(--c3-muted)]">
                        Decisions in your current folio
                      </div>
                      <ol className="mt-2 flex flex-wrap gap-2 text-xs">
                        {visitedSteps.map((s) => (
                          <li key={s} className="rounded-full bg-[var(--c3-surface)] px-3 py-1 font-medium text-[var(--c3-ink)]">
                            {s}
                          </li>
                        ))}
                      </ol>
                    </div>
                  )}
                </div>

                <div className="mt-6 space-y-3 border-t border-[var(--c3-border)] pt-4">
                  <Link
                    href={conceptSignupPath(3, { destination: destinationSlug, next: "folio" })}
                    onClick={() => setModalState("closed")}
                    className="block w-full rounded-full bg-[var(--c3-accent)] px-5 py-3 text-center text-sm font-medium text-white hover:bg-[var(--c3-accent-hover)]"
                  >
                    Save folio &amp; continue free
                  </Link>
                  <div className="flex items-center justify-between text-xs">
                    <Link
                      href={conceptSignupPath(3, { mode: "login" })}
                      onClick={() => setModalState("closed")}
                      className="text-[var(--c3-accent)] underline"
                    >
                      Sign in instead
                    </Link>
                    <button
                      type="button"
                      onClick={chat.resumeFreePreview}
                      className="text-[var(--c3-muted)] underline"
                    >
                      Return to free chat preview
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <>
                <div className="flex-1 space-y-3 overflow-y-auto p-5">
                  {chat.msgs.length === 0 ? (
                    <div className="space-y-3">
                      <p className="text-sm text-[var(--c3-muted)]">
                        Ask a direct question about {destinationName}, or start from this decision step:
                      </p>
                      <div className="space-y-2">
                        {starters.map((s) => (
                          <button
                            key={s}
                            type="button"
                            onClick={() => chat.send(s)}
                            className="flex w-full items-center justify-between gap-2 rounded-xl border border-[var(--c3-border)] bg-[var(--c3-bg)] px-4 py-3 text-left text-sm text-[var(--c3-ink)] transition-colors hover:border-[var(--c3-accent)]"
                          >
                            <span>{s}</span>
                            <span aria-hidden className="text-[var(--c3-accent)]">
                              →
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  ) : (
                    chat.msgs.map((m, i) => (
                      <div
                        key={i}
                        className={`max-w-[88%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                          m.role === "user"
                            ? "ml-auto bg-[var(--c3-accent)] text-white"
                            : "border border-[var(--c3-border)] bg-[var(--c3-bg)] text-[var(--c3-ink)]"
                        }`}
                      >
                        {m.role === "assistant" && (
                          <div className="c3-mono mb-1 flex items-center justify-between gap-2 text-[10px] uppercase tracking-wider text-[var(--c3-muted)]">
                            <span>{m.model ? CHAT_MODELS[m.model].label : "Planner"}</span>
                            {m.source === "preview" && <span>Sample guide reply</span>}
                          </div>
                        )}
                        {m.content || (chat.busy ? "Writing your answer…" : "")}
                      </div>
                    ))
                  )}
                  <div ref={endRef} />
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    chat.send(chat.input);
                  }}
                  className="border-t border-[var(--c3-border)] bg-[var(--c3-bg)] p-4"
                >
                  <div className="flex gap-2">
                    <label htmlFor="c3-modal-input" className="sr-only">
                      Ask the planner
                    </label>
                    <input
                      id="c3-modal-input"
                      value={chat.input}
                      onChange={(e) => chat.setInput(e.target.value)}
                      placeholder={`Ask another question about ${destinationName}…`}
                      maxLength={1000}
                      className="min-w-0 flex-1 rounded-full border border-[var(--c3-border-strong)] bg-[var(--c3-surface)] px-4 py-2 text-base sm:text-sm"
                    />
                    <button
                      type="submit"
                      disabled={chat.busy || !chat.input.trim()}
                      className="rounded-full bg-[var(--c3-accent)] px-5 py-2 text-sm font-medium text-white disabled:opacity-45"
                    >
                      Send
                    </button>
                  </div>
                  <div className="c3-mono mt-2 flex items-center justify-between text-[11px] text-[var(--c3-muted)]">
                    <span>
                      {chat.userTurns === 0
                        ? `First chat free · ${chat.maxFreeTurns} questions`
                        : `${chat.turnsLeft} free questions remaining`}
                    </span>
                    {chat.userTurns > 0 && (
                      <button type="button" onClick={chat.startSecondChat} className="text-[var(--c3-accent)] underline">
                        Save folio →
                      </button>
                    )}
                  </div>
                </form>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}
