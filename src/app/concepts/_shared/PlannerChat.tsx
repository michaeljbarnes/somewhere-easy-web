"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { ChatModelKey } from "@/lib/chatModels";
import { RichText } from "./RichText";
import { SignupForm, type SignupSkin } from "./SignupForm";
import { MAX_FREE_TURNS, usePlannerChat } from "./usePlannerChat";

/** The class names a direction gives the chat. The behavior is the same in all three. */
export interface ChatSkin {
  log: string;
  you: string;
  them: string;
  who: string;
  youText: string;
  themText: string;
  waiting: string;
  form: string;
  box: string;
  label: string;
  input: string;
  bar: string;
  model: string;
  modelOn: string;
  modelOff: string;
  send: string;
  starters: string;
  starter: string;
  meter: string;
  gate: string;
  gateKicker: string;
  gateTitle: string;
  gateText: string;
  gateLink: string;
  signup: SignupSkin;
}

interface Props {
  slug: string;
  name: string;
  starters: string[];
  loginHref: string;
  skin: ChatSkin;
  /** Keeps each direction's conversation apart in the browser. */
  storeKey: string;
}

/**
 * The existing planner chat and its sign-up gate, restyled per direction. It
 * talks to the same /api/chat and follows the same free-conversation rule as
 * the live panel. A question handed over in the URL (?q=) is asked straight away.
 */
export function PlannerChat({ slug, name, starters, loginHref, skin, storeKey }: Props) {
  const chat = usePlannerChat(slug, storeKey);
  const [input, setInput] = useState("");
  const asked = useRef(false);
  const endRef = useRef<HTMLDivElement>(null);
  const { ready, gated, msgs, send, busy } = chat;

  useEffect(() => {
    if (!ready || asked.current) return;
    asked.current = true; // pragma: allowlist secret
    const url = new URL(window.location.href);
    const q = url.searchParams.get("q")?.trim();
    if (!q) return;
    url.searchParams.delete("q");
    window.history.replaceState(null, "", url);
    if (gated || msgs.length) setInput(q);
    else send(q);
  }, [ready, gated, msgs.length, send]);

  useEffect(() => {
    if (busy) endRef.current?.scrollIntoView({ block: "nearest" });
  }, [busy, msgs]);

  const submit = (text: string) => {
    if (!text.trim()) return;
    send(text);
    setInput("");
  };

  return (
    <div>
      <div role="log" aria-live="polite" aria-label="Conversation" className={skin.log}>
        {msgs.map((m, i) =>
          m.role === "user" ? (
            <div key={i} className={skin.you}>
              <p className={skin.who}>You</p>
              <p className={skin.youText}>{m.content}</p>
            </div>
          ) : (
            <div key={i} className={skin.them}>
              <p className={skin.who}>Somewhere Easy{m.model ? ` · ${chat.models[m.model].label}` : ""}</p>
              {m.content ? <RichText text={m.content} className={skin.themText} /> : <p className={skin.waiting}>Looking through the {name} guide…</p>}
            </div>
          ),
        )}
        <div ref={endRef} />
      </div>

      {gated ? (
        <section aria-labelledby="gate-title" className={skin.gate}>
          <p className={skin.gateKicker}>Free account</p>
          <h2 id="gate-title" className={skin.gateTitle}>
            Keep the conversation going.
          </h2>
          <p className={skin.gateText}>Your first conversation is on us. A free account saves it, so you can pick up where you left off, on any device.</p>
          <SignupForm skin={skin.signup} />
          <p>
            <Link href={loginHref} className={skin.gateLink}>
              I already have an account
            </Link>
          </p>
        </section>
      ) : (
        <form
          className={skin.form}
          onSubmit={(e) => {
            e.preventDefault();
            submit(input);
          }}
        >
          <div className={skin.box}>
            <label htmlFor="planner-input" className={skin.label}>
              {msgs.length ? "Your reply" : "Your question"}
            </label>
            <textarea
              id="planner-input"
              rows={3}
              value={input}
              maxLength={1000}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  submit(input);
                }
              }}
              placeholder={`Ask us anything about ${name}`}
              className={skin.input}
            />
            <div className={skin.bar}>
              <div role="radiogroup" aria-label="Which model answers. We are comparing two." className="flex flex-wrap items-center gap-1">
                {(Object.keys(chat.models) as ChatModelKey[]).map((k) => (
                  <button
                    key={k}
                    type="button"
                    role="radio"
                    aria-checked={chat.model === k}
                    onClick={() => chat.setModel(k)}
                    className={`${skin.model} ${chat.model === k ? skin.modelOn : skin.modelOff}`}
                  >
                    {chat.models[k].label}
                  </button>
                ))}
              </div>
              <button type="submit" disabled={busy || !input.trim()} className={skin.send}>
                Send
              </button>
            </div>
          </div>

          {msgs.length === 0 && (
            <ul className={skin.starters}>
              {starters.map((s) => (
                <li key={s}>
                  <button type="button" onClick={() => submit(s)} className={skin.starter}>
                    {s}
                  </button>
                </li>
              ))}
            </ul>
          )}

          <p className={skin.meter}>
            Your first conversation is free · {chat.userTurns} of {MAX_FREE_TURNS} questions used
          </p>
        </form>
      )}
    </div>
  );
}
