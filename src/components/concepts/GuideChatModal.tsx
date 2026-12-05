"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { CHAT_MODELS, DEFAULT_CHAT_MODEL, type ChatModelKey } from "@/lib/chatModels";
import { buildFriendlyFallbackReply, conceptSignupPath, type ConceptId } from "./guideHelpers";

type Msg = { role: "user" | "assistant"; content: string; model?: ChatModelKey };

const FREE_KEY = "se_free_chat_used";
const MAX_FREE_TURNS = 10;
const GATE_ON = process.env.NEXT_PUBLIC_CHAT_GATE !== "off";

function freeUsed(): boolean {
  try {
    return localStorage.getItem(FREE_KEY) === "1";
  } catch {
    return false;
  }
}

function markUsed() {
  try {
    localStorage.setItem(FREE_KEY, "1");
  } catch {}
}

export interface ChatThemeTokens {
  /** Modal surface + border */
  modalSurface: string;
  headerBorder: string;
  titleClass: string;
  subtextClass: string;
  modelActive: string;
  modelIdle: string;
  userBubble: string;
  botBubble: string;
  starterButton: string;
  inputClass: string;
  sendButton: string;
  gateCta: string;
  accentLink: string;
}

export interface GuideChatInviteProps {
  concept: ConceptId;
  slug: string;
  name: string;
  eyebrow: string;
  heading: string;
  description: string;
  ctaLabel: string;
  starters: string[];
  variant: "editorial" | "field" | "postcard";
  compact?: boolean;
}

const THEME_BY_VARIANT: Record<GuideChatInviteProps["variant"], ChatThemeTokens> = {
  editorial: {
    modalSurface: "bg-[var(--c1-bg)] border-[var(--c1-rule)] text-[var(--c1-ink)]",
    headerBorder: "border-[var(--c1-rule)]",
    titleClass: "c1-display text-2xl font-semibold text-[var(--c1-ink)]",
    subtextClass: "c1-ui text-xs text-[var(--c1-muted)]",
    modelActive: "bg-[var(--c1-accent)] text-white",
    modelIdle: "border border-[var(--c1-rule)] text-[var(--c1-muted)] hover:border-[var(--c1-ink)]",
    userBubble: "bg-[var(--c1-accent)] text-white rounded-sm",
    botBubble: "bg-[var(--c1-surface)] text-[var(--c1-body)] border border-[var(--c1-rule)] rounded-sm",
    starterButton:
      "c1-ui border border-[var(--c1-rule)] bg-[var(--c1-bg)] text-[var(--c1-ink)] hover:border-[var(--c1-accent)] hover:text-[var(--c1-accent)] rounded-sm",
    inputClass:
      "c1-ui border border-[var(--c1-rule)] bg-[var(--c1-bg)] text-[var(--c1-ink)] rounded-sm focus:border-[var(--c1-accent)]",
    sendButton: "c1-ui bg-[var(--c1-accent)] text-white rounded-sm hover:opacity-90",
    gateCta: "c1-ui bg-[var(--c1-accent)] text-white rounded-sm hover:opacity-90",
    accentLink: "c1-ui text-[var(--c1-accent)] underline underline-offset-4",
  },
  field: {
    modalSurface: "bg-[var(--c2-bg)] border-[var(--c2-border)] text-[var(--c2-ink)]",
    headerBorder: "border-[var(--c2-border)]",
    titleClass: "c2-display text-2xl font-bold text-[var(--c2-ink)]",
    subtextClass: "text-xs text-[var(--c2-muted)]",
    modelActive: "bg-[var(--c2-forest)] text-white",
    modelIdle: "border border-[var(--c2-border)] bg-[var(--c2-surface)] text-[var(--c2-muted)] hover:border-[var(--c2-forest)]",
    userBubble: "bg-[var(--c2-forest)] text-white rounded-2xl rounded-br-sm",
    botBubble: "bg-[var(--c2-surface)] text-[var(--c2-ink)] border border-[var(--c2-border)] rounded-2xl rounded-bl-sm",
    starterButton:
      "border border-[var(--c2-border)] bg-[var(--c2-surface)] text-[var(--c2-ink)] hover:border-[var(--c2-forest)] hover:bg-[var(--c2-forest-soft)] rounded-xl",
    inputClass:
      "border border-[var(--c2-border)] bg-[var(--c2-surface)] text-[var(--c2-ink)] rounded-full focus:border-[var(--c2-forest)]",
    sendButton: "bg-[var(--c2-forest)] text-white rounded-full hover:opacity-90",
    gateCta: "bg-[var(--c2-forest)] text-white rounded-full hover:opacity-90",
    accentLink: "text-[var(--c2-forest)] underline underline-offset-4",
  },
  postcard: {
    modalSurface: "bg-[var(--c3-surface)] border-[var(--c3-border)] text-[var(--c3-ink)]",
    headerBorder: "border-[var(--c3-border)]",
    titleClass: "c3-sans text-xl font-semibold tracking-tight text-[var(--c3-ink)]",
    subtextClass: "text-xs text-[var(--c3-muted)]",
    modelActive: "bg-[var(--c3-dark)] text-[var(--c3-dark-ink)]",
    modelIdle: "border border-[var(--c3-border)] text-[var(--c3-muted)] hover:border-[var(--c3-dark)]",
    userBubble: "bg-[var(--c3-dark)] text-[var(--c3-dark-ink)] rounded-xl",
    botBubble: "bg-[var(--c3-bg)] text-[var(--c3-ink)] border border-[var(--c3-border)] rounded-xl",
    starterButton:
      "border border-[var(--c3-border)] bg-[var(--c3-surface)] text-[var(--c3-ink)] hover:border-[var(--c3-accent)] rounded-lg",
    inputClass:
      "border border-[var(--c3-border)] bg-[var(--c3-bg)] text-[var(--c3-ink)] rounded-full focus:border-[var(--c3-dark)]",
    sendButton: "bg-[var(--c3-accent)] text-white rounded-full hover:opacity-90",
    gateCta: "bg-[var(--c3-accent)] text-white rounded-full hover:opacity-90",
    accentLink: "text-[var(--c3-accent)] underline underline-offset-4",
  },
};

/**
 * Light, tasteful guide-page chat invitation + restyled existing chat modal
 * backed by POST /api/chat and the existing free-first-chat sign-up gate.
 */
export function GuideChatInvite({
  concept,
  slug,
  name,
  eyebrow,
  heading,
  description,
  ctaLabel,
  starters,
  variant,
  compact = false,
}: GuideChatInviteProps) {
  const [modalState, setModalState] = useState<"closed" | "open">("closed");
  const [gateState, setGateState] = useState<"active" | "gated">("active");
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [sendState, setSendState] = useState<"idle" | "busy">("idle");
  const [model, setModel] = useState<ChatModelKey>(DEFAULT_CHAT_MODEL);
  const endRef = useRef<HTMLDivElement>(null);
  const tokens = THEME_BY_VARIANT[variant];

  useEffect(() => {
    if (GATE_ON && modalState === "open" && msgs.length === 0 && freeUsed()) {
      setGateState("gated");
    }
  }, [modalState, msgs.length]);

  useEffect(() => {
    if (modalState === "open") {
      endRef.current?.scrollIntoView({ block: "end" });
    }
  }, [msgs, modalState]);

  useEffect(() => {
    if (modalState !== "open") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setModalState("closed");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [modalState]);

  const userTurns = msgs.filter((m) => m.role === "user").length;

  async function send(text: string) {
    const trimmed = text.trim();
    if (!trimmed || sendState === "busy") return;
    if (GATE_ON && userTurns >= MAX_FREE_TURNS) {
      setGateState("gated");
      return;
    }
    markUsed();
    const next: Msg[] = [...msgs, { role: "user", content: trimmed }];
    setMsgs([...next, { role: "assistant", content: "", model }]);
    setInput("");
    setSendState("busy");

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          destination: slug,
          messages: next.map(({ role, content }) => ({ role, content })),
          model,
        }),
      });
      if (!res.ok || !res.body) throw new Error("Fallback");
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let acc = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        acc += decoder.decode(value, { stream: !done });
        setMsgs([...next, { role: "assistant", content: acc, model }]);
      }
      if (!acc.trim()) throw new Error("Empty");
    } catch {
      const fallback = buildFriendlyFallbackReply(slug, trimmed);
      setMsgs([...next, { role: "assistant", content: fallback, model }]);
    } finally {
      setSendState("idle");
    }
  }

  function openWithPrompt(prompt?: string) {
    setModalState("open");
    if (prompt) {
      setGateState("active");
      void send(prompt);
    }
  }

  return (
    <>
      {variant === "editorial" && (
        <aside
          aria-label={`Plan ${name} with Somewhere Easy`}
          className={`border-t-2 border-[var(--c1-accent)] bg-[var(--c1-surface)] ${
            compact ? "p-5" : "p-6 sm:p-8"
          }`}
        >
          <p className="c1-ui text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--c1-accent)]">
            {eyebrow}
          </p>
          <h3 className="c1-display mt-2 text-2xl font-semibold leading-tight text-[var(--c1-ink)] sm:text-[1.7rem]">
            {heading}
          </h3>
          <p className="c1-serif mt-2 text-sm leading-relaxed text-[var(--c1-muted)]">
            {description}
          </p>
          <div className="mt-4 flex flex-col gap-2">
            {starters.slice(0, compact ? 2 : 3).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => openWithPrompt(s)}
                className="c1-ui flex items-center justify-between gap-2 border border-[var(--c1-rule)] bg-[var(--c1-bg)] px-3.5 py-2.5 text-left text-xs font-medium text-[var(--c1-ink)] transition hover:border-[var(--c1-accent)] hover:text-[var(--c1-accent)]"
              >
                <span>{s}</span>
                <span aria-hidden className="shrink-0 text-[var(--c1-accent)]">→</span>
              </button>
            ))}
          </div>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 pt-1">
            <button
              type="button"
              onClick={() => openWithPrompt()}
              className="c1-ui bg-[var(--c1-accent)] px-4 py-2 text-xs font-medium tracking-wide text-white transition hover:opacity-90"
            >
              {ctaLabel}
            </button>
            <span className="c1-ui text-[11px] text-[var(--c1-muted)]">
              First chat free · no account needed
            </span>
          </div>
        </aside>
      )}

      {variant === "field" && (
        <aside
          aria-label={`Chat about ${name}`}
          className={`relative overflow-hidden rounded-2xl border border-[var(--c2-border)] bg-[var(--c2-sun-soft)] ${
            compact ? "p-5" : "p-6 sm:p-8"
          }`}
        >
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="max-w-xl">
              <div className="inline-flex items-center gap-2 rounded-full bg-[var(--c2-surface)] px-3 py-1">
                <span className="inline-block h-2 w-2 rounded-full bg-[var(--c2-forest)]" />
                <span className="c2-mono text-[11px] font-medium uppercase tracking-wider text-[var(--c2-forest)]">
                  {eyebrow}
                </span>
              </div>
              <h3 className="c2-display mt-3 text-2xl font-bold leading-tight text-[var(--c2-ink)] sm:text-[1.75rem]">
                {heading}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--c2-muted)]">{description}</p>
            </div>
            <button
              type="button"
              onClick={() => openWithPrompt()}
              className="shrink-0 self-start rounded-full bg-[var(--c2-forest)] px-5 py-3 text-sm font-semibold text-white transition hover:opacity-90 sm:self-center"
            >
              {ctaLabel} →
            </button>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {starters.slice(0, compact ? 2 : 3).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => openWithPrompt(s)}
                className="rounded-full border border-[var(--c2-border)] bg-[var(--c2-surface)] px-3.5 py-2 text-left text-xs font-medium text-[var(--c2-ink)] transition hover:border-[var(--c2-forest)] hover:text-[var(--c2-forest)]"
              >
                “{s}”
              </button>
            ))}
          </div>
        </aside>
      )}

      {variant === "postcard" && (
        <aside
          aria-label={`Talk with us about ${name}`}
          className={`rounded-xl border border-[var(--c3-border)] bg-[var(--c3-surface)] ${
            compact ? "p-5" : "p-6 sm:p-8"
          }`}
        >
          <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
            <div className="max-w-xl">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--c3-accent)]">
                {eyebrow}
              </p>
              <h3 className="mt-2 text-xl font-semibold tracking-tight text-[var(--c3-ink)] sm:text-2xl">
                {heading}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--c3-muted)]">{description}</p>
            </div>
            <button
              type="button"
              onClick={() => openWithPrompt()}
              className="shrink-0 self-start rounded-full bg-[var(--c3-dark)] px-5 py-2.5 text-sm font-medium text-[var(--c3-dark-ink)] transition hover:bg-[var(--c3-accent)] md:self-auto"
            >
              {ctaLabel}
            </button>
          </div>
          <div className="mt-4 flex flex-wrap gap-2 border-t border-[var(--c3-border)] pt-4">
            {starters.slice(0, compact ? 2 : 3).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => openWithPrompt(s)}
                className="rounded-full border border-[var(--c3-border)] bg-[var(--c3-bg)] px-3.5 py-1.5 text-left text-xs text-[var(--c3-ink)] transition hover:border-[var(--c3-accent)] hover:text-[var(--c3-accent)]"
              >
                {s}
              </button>
            ))}
          </div>
        </aside>
      )}

      {modalState === "open" && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setModalState("closed");
          }}
        >
          <div
            role="dialog"
            aria-modal
            aria-label={`Chat about ${name}`}
            className={`flex h-[84dvh] w-full max-w-lg flex-col overflow-hidden border shadow-2xl sm:h-[600px] ${
              variant === "editorial" ? "rounded-t-md sm:rounded-md" : "rounded-t-2xl sm:rounded-2xl"
            } ${tokens.modalSurface}`}
          >
            {/* Header */}
            <div className={`flex items-start justify-between gap-3 border-b px-5 py-4 ${tokens.headerBorder}`}>
              <div>
                <h2 className={tokens.titleClass}>Chat about {name}</h2>
                <p className={`mt-0.5 ${tokens.subtextClass}`}>
                  Somewhere Easy · We handle the planning &amp; booking details
                </p>
                <div className="mt-2.5 flex flex-wrap items-center gap-1.5" role="radiogroup" aria-label="Chat model">
                  {(Object.keys(CHAT_MODELS) as ChatModelKey[]).map((k) => (
                    <button
                      key={k}
                      type="button"
                      role="radio"
                      aria-checked={model === k}
                      onClick={() => setModel(k)}
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium transition ${
                        model === k ? tokens.modelActive : tokens.modelIdle
                      }`}
                    >
                      {CHAT_MODELS[k].label}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => setGateState(gateState === "gated" ? "active" : "gated")}
                    className={`ml-1 text-[11px] underline-offset-2 hover:underline ${tokens.subtextClass}`}
                  >
                    {gateState === "gated" ? "Back to chat" : "Preview sign-up gate"}
                  </button>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setModalState("closed")}
                aria-label="Close chat"
                className={`rounded-md px-2.5 py-1 text-sm font-medium transition hover:opacity-70 ${tokens.subtextClass}`}
              >
                ✕
              </button>
            </div>

            {/* Body or Sign-up Gate */}
            {gateState === "gated" ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-4 px-7 py-8 text-center">
                <p className={`text-[11px] font-semibold uppercase tracking-[0.14em] ${tokens.subtextClass}`}>
                  Keep your trip notes in one place
                </p>
                <h3 className={tokens.titleClass}>Keep planning with a free account</h3>
                <p className={`max-w-sm text-sm leading-relaxed ${tokens.subtextClass}`}>
                  Your first chat is on us. Create a free account to save this {name} conversation, pick up on your
                  phone, or hand booking details to a Riva advisor.
                </p>
                <Link
                  href={conceptSignupPath(concept, `next=chat&destination=${slug}`)}
                  className={`mt-1 px-6 py-2.5 text-sm font-medium transition ${tokens.gateCta}`}
                >
                  Sign up free
                </Link>
                <Link
                  href={conceptSignupPath(concept, "mode=login")}
                  className={`text-xs font-medium ${tokens.accentLink}`}
                >
                  I already have an account
                </Link>
              </div>
            ) : (
              <>
                <div className="flex-1 space-y-3 overflow-y-auto px-5 py-4">
                  {msgs.length === 0 && (
                    <div className="space-y-2.5">
                      <p className={`text-sm leading-relaxed ${tokens.subtextClass}`}>
                        Ask anything about timing, neighborhoods, or what to book ahead in {name}.
                      </p>
                      {starters.map((s) => (
                        <button
                          key={s}
                          type="button"
                          onClick={() => send(s)}
                          className={`block w-full px-3.5 py-2.5 text-left text-sm transition ${tokens.starterButton}`}
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  )}

                  {msgs.map((m, i) => (
                    <div
                      key={i}
                      className={`max-w-[88%] px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                        m.role === "user" ? `ml-auto ${tokens.userBubble}` : tokens.botBubble
                      }`}
                    >
                      {m.role === "assistant" && m.model && (
                        <span className={`mb-1 block text-[10px] font-semibold uppercase tracking-wider ${tokens.subtextClass}`}>
                          {CHAT_MODELS[m.model].label}
                        </span>
                      )}
                      {m.content || (sendState === "busy" ? "Thinking…" : "")}
                    </div>
                  ))}
                  <div ref={endRef} />
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    void send(input);
                  }}
                  className={`flex gap-2 border-t px-4 py-3 ${tokens.headerBorder}`}
                >
                  <input
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder={`Ask about ${name}…`}
                    maxLength={1000}
                    className={`min-w-0 flex-1 px-4 py-2 text-base outline-none sm:text-sm ${tokens.inputClass}`}
                  />
                  <button
                    type="submit"
                    disabled={sendState === "busy"}
                    className={`px-4 py-2 text-sm font-medium transition disabled:opacity-50 ${tokens.sendButton}`}
                  >
                    Send
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}
