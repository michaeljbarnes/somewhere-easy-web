"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { CHAT_MODELS, type ChatModelKey } from "@/lib/chatModels";
import { TRAVELER_TYPE_LABELS } from "@/lib/types";
import { MONTH_LONG } from "@/lib/content";
import { usePrefs } from "@/components/Prefs";
import { useC2Brief } from "./C2BriefContext";
import { conceptSignupPath } from "../shared";
import { useConceptChat } from "../useConceptChat";

export function C2PlannerDrawer() {
  const {
    traveler,
    month,
    pins,
    togglePin,
    drawerOpen,
    drawerDestination,
    openDrawer,
    closeDrawer,
    pendingPrompt,
    clearPendingPrompt,
    contextSummary,
  } = useC2Brief();
  const { airport, currency } = usePrefs();
  const endRef = useRef<HTMLDivElement>(null);

  const fullContext = `${contextSummary} · Flying from ${airport}${currency ? ` · Currency ${currency}` : ""}`;
  const chat = useConceptChat({
    destinationSlug: drawerDestination.slug,
    contextNote: fullContext,
    storageKey: "se_c2_free_chat",
  });

  useEffect(() => {
    if (drawerOpen && pendingPrompt) {
      chat.send(pendingPrompt);
      clearPendingPrompt();
    }
  }, [drawerOpen, pendingPrompt, chat, clearPendingPrompt]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "nearest" });
  }, [chat.msgs.length]);

  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeDrawer();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [drawerOpen, closeDrawer]);

  const isCompare = drawerDestination.name.includes(" vs ");
  const isCountry = drawerDestination.slug === "italy" || drawerDestination.slug === "europe";
  const starters = isCompare
    ? [
        `Settle ${drawerDestination.name} for ${TRAVELER_TYPE_LABELS[traveler].toLowerCase()}${month !== null ? ` in ${MONTH_LONG[month]}` : ""}`,
        `Which fits a 5-day first trip from ${airport} better — and what should we book first?`,
        `Compare realistic mid-range budgets for ${drawerDestination.name}`,
      ]
    : isCountry
      ? [
          `Plan a calm first ${drawerDestination.name} route for ${TRAVELER_TYPE_LABELS[traveler].toLowerCase()}${month !== null ? ` in ${MONTH_LONG[month]}` : ""}`,
          `How many days in Rome vs Florence & Venice without rushing?`,
          `Which rail tickets and sights in ${drawerDestination.name} must I book ahead?`,
        ]
      : [
          `Build a calm ${drawerDestination.name} plan for ${TRAVELER_TYPE_LABELS[traveler].toLowerCase()}${month !== null ? ` in ${MONTH_LONG[month]}` : ""}`,
          `Which neighborhood in ${drawerDestination.name} works best for us?`,
          `What should we book ahead first for ${drawerDestination.name}?`,
        ];

  return (
    <>
      {/* Persistent Bottom Trip Brief & Planner Launcher */}
      {!drawerOpen && (
        <div className="fixed inset-x-3 bottom-3 z-30 mx-auto max-w-xl sm:inset-x-auto sm:right-6 sm:bottom-6 sm:w-auto">
          <button
            type="button"
            onClick={() => openDrawer()}
            className="flex w-full items-center justify-between gap-3 rounded-2xl border border-[var(--c2-accent)]/30 bg-[var(--c2-ink)] px-4 py-3 text-left text-white shadow-xl transition-transform hover:scale-[1.01] sm:w-auto"
          >
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-[11px] font-medium text-[var(--c2-mint-light)]">
                <span>Your trip brief</span>
                {pins.length > 0 && (
                  <span className="rounded-full bg-white/15 px-2 py-0.5 text-[10px] text-white">
                    {pins.length} pinned
                  </span>
                )}
              </div>
              <div className="truncate text-xs text-white/90 sm:text-sm">
                {TRAVELER_TYPE_LABELS[traveler]} · {month !== null ? MONTH_LONG[month] : "Flexible"} · Chat about{" "}
                {drawerDestination.name}
              </div>
            </div>
            <span className="shrink-0 rounded-full bg-[var(--c2-accent)] px-3 py-1.5 text-xs font-semibold text-white">
              Plan free →
            </span>
          </button>
        </div>
      )}

      {/* Brief-Backed Slide-Over Planner Drawer */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-40 flex justify-end bg-black/45"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeDrawer();
          }}
        >
          <div
            role="dialog"
            aria-modal
            aria-label={`Planner workspace for ${drawerDestination.name}`}
            className="flex h-full w-full max-w-md flex-col bg-[var(--c2-surface)] shadow-2xl"
          >
            {/* Header */}
            <div className="border-b border-[var(--c2-border)] px-5 py-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--c2-accent)]">
                    Brief-aware planner
                  </div>
                  <h2 className="text-lg font-semibold text-[var(--c2-ink)]">
                    Plan {drawerDestination.name}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={closeDrawer}
                  aria-label="Close planner workspace"
                  className="rounded-lg border border-[var(--c2-border)] px-2.5 py-1 text-xs font-medium text-[var(--c2-muted)] hover:text-[var(--c2-ink)]"
                >
                  Close
                </button>
              </div>

              {/* Active Context Chips carried automatically from the page */}
              <div className="mt-3 flex flex-wrap gap-1.5">
                <span className="rounded-full bg-[var(--c2-accent-soft)] px-2.5 py-0.5 text-xs font-medium text-[var(--c2-accent-ink)]">
                  {TRAVELER_TYPE_LABELS[traveler]}
                </span>
                <span className="rounded-full bg-[var(--c2-well)] px-2.5 py-0.5 text-xs font-medium text-[var(--c2-ink)]">
                  {month !== null ? MONTH_LONG[month] : "Any month"}
                </span>
                <span className="c2-mono rounded-full bg-[var(--c2-well)] px-2.5 py-0.5 text-xs text-[var(--c2-ink)]">
                  {airport}
                </span>
                {pins.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => togglePin(p)}
                    title="Remove from brief"
                    className="inline-flex items-center gap-1 rounded-full border border-[var(--c2-accent)]/30 bg-white px-2.5 py-0.5 text-xs text-[var(--c2-accent-ink)] hover:bg-[var(--c2-alert-soft)]"
                  >
                    <span>{p.label}</span>
                    <span aria-hidden>×</span>
                  </button>
                ))}
              </div>

              {/* Model comparison switch + Preview sign-up gate */}
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 pt-1">
                <div className="flex gap-1" role="radiogroup" aria-label="Chat model">
                  {(Object.keys(CHAT_MODELS) as ChatModelKey[]).map((k) => (
                    <button
                      key={k}
                      type="button"
                      role="radio"
                      aria-checked={chat.model === k}
                      onClick={() => chat.setModel(k)}
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                        chat.model === k
                          ? "bg-[var(--c2-ink)] text-white"
                          : "border border-[var(--c2-border)] text-[var(--c2-muted)]"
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
                    className="text-xs font-medium text-[var(--c2-accent)] underline"
                  >
                    Save brief / preview gate
                  </button>
                )}
              </div>
            </div>

            {/* Body: Sign-up Gate OR Live Chat */}
            {chat.gated ? (
              <div className="flex flex-1 flex-col justify-between overflow-y-auto p-5">
                <div className="space-y-4">
                  <div className="rounded-2xl border border-[var(--c2-accent)]/30 bg-[var(--c2-accent-soft)]/50 p-4">
                    <div className="text-xs font-semibold uppercase tracking-wider text-[var(--c2-accent-ink)]">
                      Your trip brief is ready to save
                    </div>
                    <h3 className="c2-editorial mt-1 text-2xl text-[var(--c2-ink)]">
                      Keep planning with a free account
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-[var(--c2-muted)]">
                      Your first planner chat is free. Create a free account so we keep your profile, pinned spots, and
                      conversation ready on every device.
                    </p>
                  </div>

                  {/* Preview of what gets saved */}
                  <div className="rounded-2xl border border-[var(--c2-border)] bg-[var(--c2-bg)] p-4 text-xs">
                    <div className="font-semibold uppercase tracking-wider text-[var(--c2-muted)]">
                      Saved to your account
                    </div>
                    <dl className="mt-2.5 space-y-1.5">
                      <div className="flex justify-between gap-2">
                        <dt className="text-[var(--c2-muted)]">Traveler profile</dt>
                        <dd className="font-medium text-[var(--c2-ink)]">{TRAVELER_TYPE_LABELS[traveler]}</dd>
                      </div>
                      <div className="flex justify-between gap-2">
                        <dt className="text-[var(--c2-muted)]">Target timing</dt>
                        <dd className="font-medium text-[var(--c2-ink)]">
                          {month !== null ? MONTH_LONG[month] : "Flexible"} · from {airport}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-2">
                        <dt className="text-[var(--c2-muted)]">Pinned ideas</dt>
                        <dd className="font-medium text-[var(--c2-ink)]">
                          {pins.length > 0 ? pins.map((p) => p.label).join(", ") : `${drawerDestination.name} guide`}
                        </dd>
                      </div>
                    </dl>
                  </div>

                  <p className="text-xs leading-relaxed text-[var(--c2-muted)]">
                    Want help booking hotels or timed tickets later? You can optionally share this brief with a Riva
                    travel advisor inside your account.
                  </p>
                </div>

                <div className="mt-5 space-y-2.5 border-t border-[var(--c2-border)] pt-4">
                  <Link
                    href={conceptSignupPath(2, { destination: drawerDestination.slug, next: "brief" })}
                    onClick={closeDrawer}
                    className="block w-full rounded-xl bg-[var(--c2-accent)] px-4 py-3 text-center text-sm font-semibold text-white hover:bg-[var(--c2-accent-hover)]"
                  >
                    Save brief &amp; keep chatting free
                  </Link>
                  <div className="flex items-center justify-between text-xs">
                    <Link
                      href={conceptSignupPath(2, { mode: "login" })}
                      onClick={closeDrawer}
                      className="font-medium text-[var(--c2-accent)] underline"
                    >
                      Already have an account
                    </Link>
                    <button
                      type="button"
                      onClick={chat.resumeFreePreview}
                      className="text-[var(--c2-muted)] underline"
                    >
                      Return to free chat
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <>
                <div className="flex-1 space-y-3 overflow-y-auto p-5">
                  {chat.msgs.length === 0 ? (
                    <div className="space-y-3">
                      <p className="text-sm text-[var(--c2-muted)]">
                        The planner already sees your profile above. Start with a question or tap one below:
                      </p>
                      <div className="space-y-2">
                        {starters.map((s) => (
                          <button
                            key={s}
                            type="button"
                            onClick={() => chat.send(s)}
                            className="block w-full rounded-xl border border-[var(--c2-border)] bg-[var(--c2-bg)] px-3.5 py-2.5 text-left text-sm text-[var(--c2-ink)] transition-colors hover:border-[var(--c2-accent)] hover:bg-[var(--c2-accent-soft)]/50"
                          >
                            {s}
                          </button>
                        ))}
                      </div>
                    </div>
                  ) : (
                    chat.msgs.map((m, i) => (
                      <div
                        key={i}
                        className={`max-w-[90%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-wrap ${
                          m.role === "user"
                            ? "ml-auto bg-[var(--c2-accent)] text-white"
                            : "border border-[var(--c2-border)] bg-[var(--c2-bg)] text-[var(--c2-ink)]"
                        }`}
                      >
                        {m.role === "assistant" && (
                          <div className="mb-1 flex items-center justify-between gap-2 text-[10px] font-semibold uppercase tracking-wider text-[var(--c2-muted)]">
                            <span>{m.model ? CHAT_MODELS[m.model].label : "Planner"}</span>
                            {m.source === "preview" && <span>Sample guide reply</span>}
                          </div>
                        )}
                        {m.content || (chat.busy ? "Thinking…" : "")}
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
                  className="border-t border-[var(--c2-border)] p-4"
                >
                  <div className="flex gap-2">
                    <label htmlFor="c2-chat-input" className="sr-only">
                      Ask about {drawerDestination.name}
                    </label>
                    <input
                      id="c2-chat-input"
                      value={chat.input}
                      onChange={(e) => chat.setInput(e.target.value)}
                      placeholder={`Ask for ${TRAVELER_TYPE_LABELS[traveler].toLowerCase()}…`}
                      maxLength={1000}
                      className="min-w-0 flex-1 rounded-xl border border-[var(--c2-border)] bg-[var(--c2-bg)] px-3.5 py-2 text-base sm:text-sm"
                    />
                    <button
                      type="submit"
                      disabled={chat.busy || !chat.input.trim()}
                      className="rounded-xl bg-[var(--c2-accent)] px-4 py-2 text-sm font-semibold text-white hover:bg-[var(--c2-accent-hover)] disabled:opacity-45"
                    >
                      Send
                    </button>
                  </div>
                  <div className="mt-2 flex items-center justify-between text-[11px] text-[var(--c2-muted)]">
                    <span>
                      {chat.userTurns === 0
                        ? `First chat free (${chat.maxFreeTurns} turns)`
                        : `${chat.turnsLeft} free turns left`}
                    </span>
                    {chat.userTurns > 0 && (
                      <button
                        type="button"
                        onClick={chat.startSecondChat}
                        className="font-medium text-[var(--c2-accent)] underline"
                      >
                        Save brief →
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
