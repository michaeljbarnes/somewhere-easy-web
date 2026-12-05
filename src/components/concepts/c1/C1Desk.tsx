"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { usePrefs } from "@/components/Prefs";
import { CURRENCIES } from "@/lib/currency";
import { HOME_AIRPORTS } from "@/lib/geo";
import { CHAT_MODELS, type ChatModelKey } from "@/lib/chatModels";
import { conceptSignupPath } from "../shared";
import { useConceptChat } from "../useConceptChat";

interface DeskProps {
  destinationSlug: string;
  destinationName: string;
  sectionLabel: string;
  starters: string[];
  localCurrency?: string;
}

function DeskBody({
  destinationSlug,
  destinationName,
  sectionLabel,
  starters,
  chat,
  compact = false,
}: {
  destinationSlug: string;
  destinationName: string;
  sectionLabel: string;
  starters: string[];
  chat: ReturnType<typeof useConceptChat>;
  compact?: boolean;
}) {
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "nearest" });
  }, [chat.msgs.length]);

  if (chat.gated) {
    return (
      <div className="space-y-4 border-t border-[var(--c1-rule)] pt-4">
        <div className="space-y-1.5">
          <div className="c1-mono text-[11px] uppercase tracking-wider text-[var(--c1-accent)]">
            Free chat complete · Step 2
          </div>
          <h3 className="c1-serif text-xl font-medium text-[var(--c1-ink)]">
            Keep your {destinationName} notes in a free folio
          </h3>
          <p className="text-sm leading-relaxed text-[var(--c1-muted)]">
            Your first conversation is always free. Open a free account to continue chatting, keep this thread across
            guides, and share your plan with a Riva advisor if you ever want help booking.
          </p>
        </div>

        <div className="space-y-2 border border-[var(--c1-rule)] bg-[var(--c1-surface)] p-3 text-xs text-[var(--c1-muted)]">
          <div className="c1-mono uppercase tracking-wider text-[var(--c1-ink)]">Included free</div>
          <ul className="space-y-1">
            <li>• Carry this {destinationName} conversation forward</li>
            <li>• Unlimited planner questions across every city</li>
            <li>• Save comparisons &amp; neighborhood picks</li>
          </ul>
        </div>

        <div className="flex flex-col gap-2">
          <Link
            href={conceptSignupPath(1, { next: "chat", destination: destinationSlug })}
            className="block w-full bg-[var(--c1-accent)] px-4 py-2.5 text-center text-sm font-medium text-white hover:bg-[var(--c1-accent-hover)]"
          >
            Create free folio
          </Link>
          <div className="flex items-center justify-between gap-2 text-xs">
            <Link
              href={conceptSignupPath(1, { mode: "login", destination: destinationSlug })}
              className="text-[var(--c1-teal)] underline"
            >
              I have an account
            </Link>
            <button
              type="button"
              onClick={chat.resumeFreePreview}
              className="text-[var(--c1-muted)] underline hover:text-[var(--c1-ink)]"
            >
              Back to chat preview
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {/* Model toggle + free allowance */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--c1-rule)] pb-2.5">
        <div className="flex items-center gap-1" role="radiogroup" aria-label="Planner model">
          {(Object.keys(CHAT_MODELS) as ChatModelKey[]).map((k) => {
            const on = chat.model === k;
            return (
              <button
                key={k}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => chat.setModel(k)}
                className={`c1-mono px-2 py-0.5 text-[11px] transition-colors ${
                  on
                    ? "bg-[var(--c1-ink)] text-white"
                    : "border border-[var(--c1-rule)] bg-[var(--c1-surface)] text-[var(--c1-muted)] hover:text-[var(--c1-ink)]"
                }`}
              >
                {k === "neon" ? "Gemini 4 Neon" : "GPT 6.2 Sol"}
              </button>
            );
          })}
        </div>
        <button
          type="button"
          onClick={chat.triggerGate}
          className="c1-mono text-[11px] text-[var(--c1-accent-ink)] underline hover:text-[var(--c1-accent)]"
        >
          Preview gate
        </button>
      </div>

      {/* Conversation thread or contextual starters */}
      <div className={`space-y-3 overflow-y-auto ${compact ? "max-h-[45dvh]" : "max-h-[340px]"} pr-0.5`}>
        {chat.msgs.length === 0 ? (
          <div className="space-y-2">
            <p className="text-xs leading-relaxed text-[var(--c1-muted)]">
              First conversation is free ({chat.maxFreeTurns} questions). Ask while reading{" "}
              <span className="font-medium text-[var(--c1-ink)]">{sectionLabel}</span>:
            </p>
            <div className="space-y-1.5">
              {starters.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => chat.send(s)}
                  className="group flex w-full items-start justify-between gap-2 border border-[var(--c1-rule)] bg-[var(--c1-surface)] px-3 py-2 text-left text-xs leading-snug text-[var(--c1-ink)] transition-colors hover:border-[var(--c1-accent)]"
                >
                  <span>{s}</span>
                  <span aria-hidden className="shrink-0 text-[var(--c1-accent)] group-hover:translate-x-0.5">
                    →
                  </span>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            {chat.msgs.map((m, i) => (
              <div
                key={i}
                className={
                  m.role === "user"
                    ? "border-l-2 border-[var(--c1-accent)] pl-3 text-sm font-medium text-[var(--c1-ink)]"
                    : "border border-[var(--c1-rule)] bg-[var(--c1-surface)] p-3 text-sm leading-relaxed text-[var(--c1-ink)] whitespace-pre-wrap"
                }
              >
                {m.role === "assistant" && (
                  <div className="c1-mono mb-1 flex items-center justify-between gap-2 text-[10px] uppercase tracking-wider text-[var(--c1-muted)]">
                    <span>{m.model ? CHAT_MODELS[m.model].label : "Planner"}</span>
                    {m.source === "preview" && <span>Sample guide reply</span>}
                  </div>
                )}
                {m.content || (chat.busy ? "Drafting your answer…" : "")}
              </div>
            ))}
            <div ref={endRef} />
          </div>
        )}
      </div>

      {/* Input form */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          chat.send(chat.input);
        }}
        className="space-y-2 border-t border-[var(--c1-rule)] pt-3"
      >
        <div className="flex gap-1.5">
          <label htmlFor={`c1-desk-input-${compact ? "m" : "d"}`} className="sr-only">
            Ask the planner about {destinationName}
          </label>
          <input
            id={`c1-desk-input-${compact ? "m" : "d"}`}
            value={chat.input}
            onChange={(e) => chat.setInput(e.target.value)}
            placeholder={`Ask about ${destinationName}…`}
            maxLength={1000}
            className="min-w-0 flex-1 border border-[var(--c1-rule-strong)] bg-[var(--c1-surface)] px-3 py-2 text-base text-[var(--c1-ink)] placeholder:text-[var(--c1-muted)] sm:text-sm"
          />
          <button
            type="submit"
            disabled={chat.busy || !chat.input.trim()}
            className="shrink-0 bg-[var(--c1-accent)] px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-[var(--c1-accent-hover)] disabled:opacity-45"
          >
            Ask
          </button>
        </div>
        <div className="c1-mono flex items-center justify-between text-[11px] text-[var(--c1-muted)]">
          <span>
            {chat.userTurns === 0
              ? "First chat free · no account"
              : `${chat.turnsLeft} of ${chat.maxFreeTurns} free turns left`}
          </span>
          {chat.userTurns > 0 && (
            <button
              type="button"
              onClick={chat.startSecondChat}
              className="text-[var(--c1-teal)] underline"
            >
              Save thread →
            </button>
          )}
        </div>
      </form>
    </div>
  );
}

/**
 * Concept 1's signature Margin Companion:
 * - On desktop: sits quietly in the right margin alongside the guide, never covering the prose or data.
 * - On mobile: renders an editorial inline card inside the reading flow + a slim sticky reading-bar sheet.
 */
export function C1DeskLayout({
  destinationSlug,
  destinationName,
  sectionLabel,
  starters,
  localCurrency,
  children,
}: DeskProps & { children: React.ReactNode }) {
  const { airport, setAirport, currency, setCurrency } = usePrefs();
  const [sheetState, setSheetState] = useState<"closed" | "open">("closed");
  const mobileOpen = sheetState === "open";

  const chat = useConceptChat({
    destinationSlug,
    contextNote: `Reading ${destinationName} (${sectionLabel}), home airport ${airport}, currency ${currency ?? localCurrency ?? "local"}`,
    storageKey: "se_c1_free_chat",
  });

  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSheetState("closed");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mobileOpen]);

  return (
    <>
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start xl:grid-cols-[minmax(0,1fr)_360px]">
        {/* Main Editorial Broadsheet Column */}
        <div className="min-w-0 space-y-8">
          {children}

          {/* Mobile/tablet inline editorial desk invite inside reading flow */}
          <section
            aria-label={`Ask the desk about ${destinationName}`}
            className="border-y border-[var(--c1-rule-strong)] bg-[var(--c1-surface)] p-4 lg:hidden"
          >
            <div className="flex items-baseline justify-between gap-2">
              <div className="c1-mono text-[11px] uppercase tracking-wider text-[var(--c1-accent)]">
                Ask the Desk · {destinationName}
              </div>
              <span className="c1-mono text-[11px] text-[var(--c1-muted)]">First chat free</span>
            </div>
            <p className="c1-serif mt-1 text-lg text-[var(--c1-ink)]">
              Still weighing timing, neighborhoods, or pacing?
            </p>
            <div className="mt-3 space-y-1.5">
              {starters.slice(0, 2).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => {
                    setSheetState("open");
                    chat.send(s);
                  }}
                  className="flex w-full items-center justify-between gap-2 border border-[var(--c1-rule)] bg-[var(--c1-bg)] px-3 py-2 text-left text-xs text-[var(--c1-ink)] hover:border-[var(--c1-accent)]"
                >
                  <span>{s}</span>
                  <span aria-hidden className="text-[var(--c1-accent)]">
                    →
                  </span>
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setSheetState("open")}
              className="mt-3 w-full bg-[var(--c1-ink)] px-4 py-2 text-xs font-medium text-white hover:bg-[var(--c1-accent)]"
            >
              Open planner conversation
            </button>
          </section>
        </div>

        {/* Desktop Persistent Margin Rail */}
        <aside
          aria-label="Trip settings and planner desk"
          className="hidden lg:sticky lg:top-6 lg:block lg:border-l lg:border-[var(--c1-rule)] lg:pl-7"
        >
          <div className="space-y-6">
            {/* Compact Trip Ledger Preferences */}
            <div className="space-y-2.5 border-b border-[var(--c1-rule)] pb-5">
              <div className="c1-mono text-[11px] uppercase tracking-wider text-[var(--c1-muted)]">
                Reader ledger
              </div>
              <div className="grid grid-cols-2 gap-2">
                <label className="block space-y-1">
                  <span className="c1-mono block text-[10px] uppercase tracking-wider text-[var(--c1-muted)]">
                    Flying from
                  </span>
                  <select
                    aria-label="Your home airport"
                    value={airport}
                    onChange={(e) => setAirport(e.target.value)}
                    className="w-full border border-[var(--c1-rule-strong)] bg-[var(--c1-surface)] px-2 py-1.5 text-xs text-[var(--c1-ink)]"
                  >
                    {HOME_AIRPORTS.map((a) => (
                      <option key={a.code} value={a.code}>
                        {a.code} · {a.city}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block space-y-1">
                  <span className="c1-mono block text-[10px] uppercase tracking-wider text-[var(--c1-muted)]">
                    Currency
                  </span>
                  <select
                    aria-label="Display currency"
                    value={currency ?? ""}
                    onChange={(e) => setCurrency(e.target.value || null)}
                    className="w-full border border-[var(--c1-rule-strong)] bg-[var(--c1-surface)] px-2 py-1.5 text-xs text-[var(--c1-ink)]"
                  >
                    <option value="">{localCurrency ? `Local (${localCurrency})` : "Local"}</option>
                    {CURRENCIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            </div>

            {/* Live Margin Planner */}
            <div className="space-y-3">
              <div>
                <div className="c1-mono text-[11px] uppercase tracking-wider text-[var(--c1-accent)]">
                  Ask the Desk
                </div>
                <h2 className="c1-serif mt-0.5 text-xl font-medium text-[var(--c1-ink)]">
                  Planner · {destinationName}
                </h2>
              </div>

              <DeskBody
                destinationSlug={destinationSlug}
                destinationName={destinationName}
                sectionLabel={sectionLabel}
                starters={starters}
                chat={chat}
              />
            </div>

            {/* Calm Riva Bridge */}
            <div className="border-t border-[var(--c1-rule)] pt-4 text-xs leading-relaxed text-[var(--c1-muted)]">
              <span className="font-medium text-[var(--c1-ink)]">Prefer a human to book?</span>{" "}
              Riva, our sister travel agency, can turn a saved brief into hotels and timed entries.
            </div>
          </div>
        </aside>
      </div>

      {/* Mobile Sticky Bottom Reading Bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-[var(--c1-rule-strong)] bg-[var(--c1-surface)]/95 px-4 py-2.5 backdrop-blur lg:hidden">
        <div className="mx-auto flex max-w-2xl items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="c1-mono truncate text-[10px] uppercase tracking-wider text-[var(--c1-accent)]">
              Ask the Desk · {destinationName}
            </div>
            <div className="truncate text-xs text-[var(--c1-muted)]">
              {chat.msgs.length > 0
                ? `${chat.msgs.length} messages in thread`
                : "First conversation free · calm planner"}
            </div>
          </div>
          <button
            type="button"
            onClick={() => setSheetState("open")}
            className="shrink-0 bg-[var(--c1-accent)] px-3.5 py-2 text-xs font-medium text-white hover:bg-[var(--c1-accent-hover)]"
          >
            {chat.msgs.length > 0 ? "Resume chat" : "Chat now"}
          </button>
        </div>
      </div>

      {/* Mobile Full Sheet Drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 flex flex-col justify-end bg-black/45 lg:hidden"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSheetState("closed");
          }}
        >
          <div
            role="dialog"
            aria-modal
            aria-label={`Ask the Desk about ${destinationName}`}
            className="flex max-h-[88dvh] flex-col border-t-2 border-[var(--c1-accent)] bg-[var(--c1-bg)] px-4 pt-4 pb-5 shadow-2xl"
          >
            <div className="mb-3 flex items-start justify-between gap-3">
              <div>
                <div className="c1-mono text-[10px] uppercase tracking-wider text-[var(--c1-accent)]">
                  Ask the Desk · {sectionLabel}
                </div>
                <h2 className="c1-serif text-xl font-medium text-[var(--c1-ink)]">
                  Chat about {destinationName}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSheetState("closed")}
                aria-label="Close planner"
                className="border border-[var(--c1-rule)] bg-[var(--c1-surface)] px-2.5 py-1 text-xs text-[var(--c1-ink)]"
              >
                Close
              </button>
            </div>
            <DeskBody
              destinationSlug={destinationSlug}
              destinationName={destinationName}
              sectionLabel={sectionLabel}
              starters={starters}
              chat={chat}
              compact
            />
          </div>
        </div>
      )}
    </>
  );
}
