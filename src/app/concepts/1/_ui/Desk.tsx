"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { ChatModelKey } from "@/lib/chatModels";
import { RichText } from "../../_shared/RichText";
import { MAX_FREE_TURNS, usePlannerChat } from "../../_shared/usePlannerChat";
import { briefContext, briefRequest, BriefRows, decidedCount, useBrief } from "./brief";
import type { DecisionKey } from "./decisions";
import { Arrow, Label, Mark, textLink } from "./kit";
import { SignupForm } from "./SignupForm";

interface Props {
  slug: string;
  name: string;
  guideHref: string;
  /** Decision pages, when this place has a full guide. */
  hrefs: Record<DecisionKey, string> | null;
  starters: string[];
  loginHref: string;
}

/** The planning desk: the brief on one side, the conversation on the other. */
export function Desk({ slug, name, guideHref, hrefs, starters, loginHref }: Props) {
  const chat = usePlannerChat(slug, "c1");
  const { brief } = useBrief(slug, name);
  const request = briefRequest(name, brief);
  const [input, setInput] = useState("");
  const [touched, setTouched] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  // Open with the question the traveler came with, or with their brief written out.
  useEffect(() => {
    if (!chat.ready || touched || chat.msgs.length) return;
    const q = new URLSearchParams(window.location.search).get("q");
    setInput(q ?? request);
  }, [chat.ready, chat.msgs.length, request, touched]);

  useEffect(() => {
    if (chat.busy) endRef.current?.scrollIntoView({ block: "nearest" });
  }, [chat.busy, chat.msgs]);

  const submit = (text: string) => {
    if (!text.trim()) return;
    chat.send(text, text.trim() === request ? undefined : briefContext(name, brief));
    setInput("");
    setTouched(true); // pragma: allowlist secret
  };

  return (
    <div className="grid gap-x-14 gap-y-8 pt-8 lg:grid-cols-[19rem_minmax(0,1fr)] lg:pt-12">
      <header className="lg:col-start-2">
        <Label>The planning desk</Label>
        <h1 className="mt-2 font-b-display text-[clamp(2.4rem,10vw,4rem)] leading-[0.98] tracking-[-0.025em] text-balance">
          Plan {name} with the planner.
        </h1>
        <p className="mt-4 max-w-[36rem] text-[17px] text-b-muted">
          It answers from the {name} guide, and tells you when something changes often, like prices or entry rules.
        </p>
      </header>

      <aside aria-label={`Your ${name} brief`} className="lg:col-start-1 lg:row-span-2 lg:row-start-1">
        <div className="rounded-lg border border-b-ink bg-b-card p-5 lg:sticky lg:top-6">
          <div className="flex items-baseline justify-between">
            <Label>Your brief</Label>
            {hrefs && <span className="font-b-mono text-[11px] text-b-muted tabular-nums">{decidedCount(brief)} of 5</span>}
          </div>
          <p className="mt-1 mb-4 font-b-display text-[2rem] leading-none italic">{name}</p>
          {hrefs ? (
            <BriefRows slug={slug} name={name} hrefs={hrefs} />
          ) : (
            <p className="border-y border-b-line py-3 text-sm text-b-muted">
              A brief starts once you pick a place with a full guide. Until then, ask anything.
            </p>
          )}
          <p className="mt-3 text-sm">
            <Link href={guideHref} className={textLink}>
              Back to the {name} guide
            </Link>
          </p>
        </div>
      </aside>

      <section aria-label="Conversation" className="min-w-0 lg:col-start-2">
        <div role="log" aria-live="polite" className="space-y-8">
          {chat.msgs.map((m, i) =>
            m.role === "user" ? (
              <div key={i} className="border-l-2 border-b-pen pl-4">
                <p className="font-b-mono text-[11px] tracking-[0.14em] text-b-pen uppercase">You</p>
                <p className="mt-1 text-[17px] font-medium">{m.content}</p>
                {m.context && <p className="mt-1 text-sm text-b-muted">Sent with it: {m.context}</p>}
              </div>
            ) : (
              <div key={i}>
                <p className="font-b-mono text-[11px] tracking-[0.14em] text-b-muted uppercase">
                  Planner{m.model ? ` · ${chat.models[m.model].label}` : ""}
                </p>
                {m.content ? (
                  <RichText text={m.content} className="mt-2 max-w-[40rem] font-b-display text-[1.25rem] leading-[1.5]" />
                ) : (
                  <p className="mt-2 font-b-display text-[1.25rem] text-b-muted italic">Reading the guide…</p>
                )}
              </div>
            ),
          )}
          <div ref={endRef} />
        </div>

        {chat.gated ? (
          <div className={`rounded-lg border border-b-ink bg-b-card p-5 sm:p-7 ${chat.msgs.length ? "mt-10" : ""}`}>
            <Label>Free account</Label>
            <p className="mt-2 font-b-display text-[clamp(1.9rem,7vw,2.75rem)] leading-[1.05] tracking-[-0.02em]">
              Keep your <Mark>brief</Mark>, and keep planning.
            </p>
            <p className="mt-3 max-w-[34rem] text-[17px] text-b-muted">
              Your first conversation is on us. A free account saves what you&apos;ve decided and what the planner said, so you pick up where you left
              off.
            </p>
            <div className="mt-5 max-w-[34rem]">
              <SignupForm />
            </div>
            <p className="mt-4 text-sm">
              <Link href={loginHref} className={textLink}>
                I already have an account
              </Link>
            </p>
          </div>
        ) : (
          <form
            className={chat.msgs.length ? "mt-10" : ""}
            onSubmit={(e) => {
              e.preventDefault();
              submit(input);
            }}
          >
            <div className="rounded-lg border border-b-ink bg-b-card focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-b-pen">
              <label htmlFor="desk-input" className="block px-4 pt-3 font-b-mono text-[11px] tracking-[0.14em] text-b-muted uppercase">
                {chat.msgs.length ? "Your reply" : request && input === request ? "Your brief, written out. Edit it or send it." : "Your question"}
              </label>
              <textarea
                id="desk-input"
                rows={3}
                value={input}
                maxLength={1000}
                onChange={(e) => {
                  setInput(e.target.value);
                  setTouched(true); // pragma: allowlist secret
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    submit(input);
                  }
                }}
                placeholder={`Ask anything about planning ${name}`}
                className="block w-full resize-none bg-transparent px-4 pt-1 pb-2 font-b-display text-[1.25rem] leading-snug outline-none placeholder:text-b-muted"
              />
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-b-line px-4 py-2.5">
                <div role="radiogroup" aria-label="Planner model. We are comparing two." className="flex items-center gap-1 text-xs">
                  {(Object.keys(chat.models) as ChatModelKey[]).map((k) => (
                    <button
                      key={k}
                      type="button"
                      role="radio"
                      aria-checked={chat.model === k}
                      onClick={() => chat.setModel(k)}
                      className={`rounded-full border px-2.5 py-1 ${chat.model === k ? "border-b-ink bg-b-ink text-b-paper" : "border-b-edge text-b-muted hover:border-b-ink"}`}
                    >
                      {chat.models[k].label}
                    </button>
                  ))}
                </div>
                <button
                  type="submit"
                  disabled={chat.busy || !input.trim()}
                  className="inline-flex items-center gap-2 rounded-full bg-b-pen px-5 py-2.5 text-[15px] font-medium text-white hover:bg-b-ink disabled:bg-b-muted"
                >
                  {chat.msgs.length ? "Send" : "Send to the planner"} <Arrow />
                </button>
              </div>
            </div>

            {chat.msgs.length === 0 && (
              <ul className="mt-4 flex flex-wrap gap-2">
                {starters.map((s) => (
                  <li key={s}>
                    <button
                      type="button"
                      onClick={() => submit(s)}
                      className="rounded-full border border-b-edge px-3.5 py-2 text-left text-sm hover:border-b-ink hover:bg-b-pen-soft"
                    >
                      {s}
                    </button>
                  </li>
                ))}
              </ul>
            )}

            <p className="mt-4 font-b-mono text-[11px] tracking-[0.08em] text-b-muted uppercase">
              Your first conversation is free · {chat.userTurns} of {MAX_FREE_TURNS} questions used
            </p>
          </form>
        )}
      </section>
    </div>
  );
}
