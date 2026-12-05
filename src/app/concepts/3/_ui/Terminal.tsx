"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { ChatModelKey } from "@/lib/chatModels";
import { RichText } from "../../_shared/RichText";
import { MAX_FREE_TURNS, usePlannerChat } from "../../_shared/usePlannerChat";
import { Arrow, Line, LineBadge, link, mono, Stop, stopTitle } from "./line";
import { SignupForm } from "./SignupForm";

/**
 * The planner as the last stop: the conversation is drawn on the same line as
 * the guide. Open stops are the traveler, filled stops are the planner.
 */
export function Terminal({ slug, name, guideHref, starters, loginHref }: { slug: string; name: string; guideHref: string; starters: string[]; loginHref: string }) {
  const chat = usePlannerChat(slug, "c3");
  const [input, setInput] = useState("");
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get("q");
    if (q) setInput(q);
  }, []);
  useEffect(() => {
    if (chat.msgs.length) endRef.current?.scrollIntoView({ block: "nearest" });
  }, [chat.msgs]);

  const submit = (text: string) => {
    if (!text.trim() || chat.busy) return;
    chat.send(text);
    setInput("");
  };
  const fresh = chat.msgs.length === 0;

  return (
    <div className="pt-5">
      <header className="space-y-3">
        <p className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
          <LineBadge>{name} line</LineBadge>
          <span className={`${mono} text-t-muted`}>End of the line</span>
        </p>
        <h1 className="text-[clamp(2.4rem,11vw,4.75rem)] leading-[0.92] font-black tracking-[-0.04em] text-balance">Plan {name} with the planner</h1>
        <p className="max-w-[40rem] text-[1.125rem] leading-snug sm:text-[1.3rem]">
          It has read every stop on the line. Ask in your own words. Your first conversation is free.
        </p>
      </header>

      <div className="mt-8 max-w-[44rem]">
        <Line label="Conversation">
          <Stop first mark="major">
            <p className={`${mono} text-t-muted`}>You arrived from</p>
            <p className={stopTitle}>
              <Link href={guideHref} className={link}>
                The {name} guide
              </Link>
            </p>
          </Stop>

          <li className="contents">
            <ol role="log" aria-live="polite" className="contents">
              {chat.msgs.map((m, i) =>
                m.role === "user" ? (
                  <Stop key={i} mark="stop" pad="pb-6">
                    <p className={`${mono} text-t-muted`}>You</p>
                    <p className="text-[1.2rem] leading-snug font-bold">{m.content}</p>
                  </Stop>
                ) : (
                  <Stop key={i} mark="solid" pad="pb-6">
                    <p className={`${mono} text-t-muted`}>Planner{m.model ? ` · ${chat.models[m.model].label}` : ""}</p>
                    {m.content ? (
                      <RichText text={m.content} className="mt-1 space-y-2.5 text-[17px] leading-relaxed [&_ol]:list-decimal [&_ol]:pl-5 [&_ul]:list-disc [&_ul]:pl-5" />
                    ) : (
                      <p className="mt-1 text-[17px] text-t-muted">Reading the guide…</p>
                    )}
                  </Stop>
                ),
              )}
            </ol>
          </li>

          {fresh &&
            !chat.gated &&
            starters.map((s) => (
              <Stop key={s} dashed pad="pb-4">
                <button type="button" onClick={() => submit(s)} className="-mt-1 inline-flex min-h-11 items-center gap-2 border-2 border-t-ink px-3 text-left text-[15px] font-bold hover:bg-t-ink hover:text-white">
                  {s} <Arrow />
                </button>
              </Stop>
            ))}

          {chat.gated ? (
            <Stop last mark="terminal">
              <p className={`${mono} text-t-muted`}>End of the free line</p>
              <h2 className="text-[clamp(1.75rem,8vw,2.5rem)] leading-none font-black tracking-[-0.03em]">Keep your line, and keep going.</h2>
              <p className="mt-3 max-w-[34rem] text-[17px]">
                Your first conversation is on us. A free account keeps your place on the line and everything the planner said, so you can pick it up on any device.
              </p>
              <div className="mt-5">
                <SignupForm />
              </div>
              <p className="mt-3 text-[15px]">
                <Link href={loginHref} className={link}>
                  I already have an account
                </Link>
              </p>
            </Stop>
          ) : (
            <Stop last mark="here">
              <div ref={endRef} />
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  submit(input);
                }}
              >
                <label htmlFor="line-ask" className={`${mono} text-t-muted`}>
                  {fresh ? "Or ask your own question" : "Your next question"}
                </label>
                <div className="mt-1 border-2 border-t-ink focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-t-ink">
                  <textarea
                    id="line-ask"
                    rows={2}
                    value={input}
                    maxLength={1000}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        submit(input);
                      }
                    }}
                    placeholder={`Ask anything about planning ${name}`}
                    className="block w-full resize-none bg-transparent px-3 py-2.5 text-[17px] outline-none placeholder:text-t-muted"
                  />
                  <div className="flex flex-wrap items-center justify-between gap-2 border-t-2 border-t-ink">
                    <label className="flex items-center gap-2 pl-3 text-[13px] text-t-muted">
                      Model
                      <select value={chat.model} onChange={(e) => chat.setModel(e.target.value as ChatModelKey)} className="bg-transparent py-2 font-bold text-t-ink">
                        {(Object.keys(chat.models) as ChatModelKey[]).map((k) => (
                          <option key={k} value={k}>
                            {chat.models[k].label}
                          </option>
                        ))}
                      </select>
                    </label>
                    <button type="submit" disabled={chat.busy || !input.trim()} className="inline-flex min-h-11 items-center gap-2 bg-t-ink px-4 text-[15px] font-bold text-white disabled:bg-t-rule disabled:text-t-muted">
                      Send <Arrow />
                    </button>
                  </div>
                </div>
                <p className="mt-2 font-t-mono text-xs text-t-muted">
                  First conversation free · {chat.userTurns} of {MAX_FREE_TURNS} questions used
                </p>
              </form>
            </Stop>
          )}
        </Line>
      </div>
    </div>
  );
}
