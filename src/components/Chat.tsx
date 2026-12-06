"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import type { Invite } from "@/lib/editorial";
import type { ChatModelKey } from "@/lib/chatModels";
import { button, buttonQuiet, field, h2, label, small, Stamp, tapLink } from "./kit";
import { RichText } from "./RichText";
import { MAX_FREE_TURNS, usePlannerChat } from "./usePlannerChat";

type Chat = ReturnType<typeof usePlannerChat>;

/**
 * The invitation to chat: one line, one field and a couple of ways in. It
 * opens the planner chat in a panel over the page, so the guide stays where
 * you left it.
 */
export function ChatInvite({ slug, name, invite, className = "" }: { slug: string; name: string; invite: Invite; className?: string }) {
  const id = useId();
  const chat = usePlannerChat(slug);
  const panel = useRef<HTMLDialogElement>(null);
  const [draft, setDraft] = useState("");

  const open = (question = "") => {
    panel.current?.showModal();
    if (question.trim()) chat.send(question);
    setDraft("");
  };

  return (
    <aside aria-labelledby={`${id}-title`} className={`-mx-4 border-y-[1.5px] border-ink bg-land px-4 py-8 sm:mx-0 sm:max-w-[44rem] sm:border-x-[1.5px] sm:px-10 sm:py-10 ${className}`}>
      <h2 id={`${id}-title`} className={h2}>
        {invite.title}
      </h2>
      <p className="mt-3 text-[1.0625rem] leading-relaxed text-soft">{invite.line}</p>
      <form
        className="mt-5 flex flex-wrap gap-3"
        onSubmit={(e) => {
          e.preventDefault();
          open(draft);
        }}
      >
        <div className="min-w-0 flex-[1_1_15rem]">
          <label htmlFor={`${id}-q`} className="sr-only">
            Your question about {name}
          </label>
          <input id={`${id}-q`} value={draft} onChange={(e) => setDraft(e.target.value)} maxLength={300} placeholder={invite.placeholder} className={field} />
        </div>
        <button type="submit" className={`${button} max-sm:w-full`}>
          {chat.msgs.length ? "Continue chatting" : "Start chatting"}
        </button>
      </form>
      <ul className="mt-3">
        {invite.starters.map((s) => (
          <li key={s}>
            <button type="button" onClick={() => open(s)} className={`${tapLink} text-left text-[1.0625rem]`}>
              {s}
            </button>
          </li>
        ))}
      </ul>
      <ChatPanel ref={panel} slug={slug} name={name} chat={chat} starters={invite.starters} />
    </aside>
  );
}

function ChatPanel({ ref, slug, name, chat, starters }: { ref: React.RefObject<HTMLDialogElement | null>; slug: string; name: string; chat: Chat; starters: string[] }) {
  const id = useId();
  const [input, setInput] = useState("");
  const end = useRef<HTMLDivElement>(null);
  const { msgs, busy, gated } = chat;

  useEffect(() => {
    end.current?.scrollIntoView({ block: "nearest" });
  }, [msgs]);

  const submit = (text: string) => {
    if (!text.trim() || busy) return;
    chat.send(text);
    setInput("");
  };

  return (
    <dialog
      ref={ref}
      aria-labelledby={`${id}-title`}
      className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none flex-col bg-land p-0 text-ink backdrop:bg-ink/50 open:flex sm:ml-auto sm:max-w-[30rem] sm:border-l-[1.5px] sm:border-ink"
    >
      <header className="flex shrink-0 items-center justify-between gap-3 border-b-[1.5px] border-ink py-2 pr-2 pl-4">
        <h2 id={`${id}-title`} className="text-[1.25rem] leading-tight font-bold">
          Chat about {name}
        </h2>
        <button type="button" onClick={() => ref.current?.close()} className={`${buttonQuiet} px-4`}>
          Close
        </button>
      </header>

      <div className={gated && !msgs.length ? "hidden" : "flex-1 overflow-y-auto px-4 py-5"}>
        {msgs.length === 0 && !gated && (
          <div>
            <p className="text-[1.0625rem] leading-relaxed">Ask us anything about planning a trip to {name}. Tell us who&apos;s going and when, and we&apos;ll shape it around you.</p>
            <ul className="mt-2">
              {starters.map((s) => (
                <li key={s}>
                  <button type="button" onClick={() => submit(s)} className={`${tapLink} text-left text-[1.0625rem]`}>
                    {s}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
        <div role="log" aria-live="polite" aria-label="Conversation" className="space-y-5">
          {msgs.map((m, i) =>
            m.role === "user" ? (
              <div key={i} className="ml-8 border-[1.5px] border-ink bg-sea px-3.5 py-3">
                <p className={`${label} text-soft`}>You</p>
                <p className="mt-1 text-[1.0625rem] leading-relaxed whitespace-pre-wrap">{m.content}</p>
              </div>
            ) : (
              <div key={i}>
                <p className={`${label} text-soft`}>Somewhere Easy{m.model ? ` · ${chat.models[m.model].label}` : ""}</p>
                {m.content ? (
                  <RichText text={m.content} className="mt-1 text-[1.0625rem] leading-relaxed" />
                ) : (
                  <p className="mt-1 text-[1.0625rem] leading-relaxed text-soft">Looking through the {name} guide…</p>
                )}
              </div>
            ),
          )}
        </div>
        <div ref={end} />
      </div>

      {gated ? (
        <section aria-labelledby={`${id}-gate`} className={`px-4 py-6 ${msgs.length ? "shrink-0 border-t-[1.5px] border-ink" : "flex-1 overflow-y-auto pt-10"}`}>
          <Stamp>Free account</Stamp>
          <h3 id={`${id}-gate`} className="mt-3 text-[1.5rem] leading-tight font-bold">
            Keep the conversation going.
          </h3>
          <p className="mt-2 text-[1.0625rem] leading-relaxed">Your first conversation is on us. A free account saves it, so you can pick up where you left off.</p>
          <Link href={`/signup?next=chat&destination=${slug}`} className={`${button} mt-4 w-full`}>
            Sign up free
          </Link>
          <p className="mt-1 text-center">
            <Link href="/signup?mode=login" className={`${tapLink} text-base`}>
              I already have an account
            </Link>
          </p>
        </section>
      ) : (
        <form
          className="shrink-0 border-t-[1.5px] border-ink px-4 pt-3 pb-2"
          onSubmit={(e) => {
            e.preventDefault();
            submit(input);
          }}
        >
          <label htmlFor={`${id}-input`} className="sr-only">
            {msgs.length ? "Your reply" : "Your question"}
          </label>
          <div className="flex gap-2">
            <input id={`${id}-input`} value={input} onChange={(e) => setInput(e.target.value)} maxLength={1000} placeholder={`Ask about ${name}`} className={`${field} min-w-0 flex-1`} />
            <button type="submit" disabled={busy} className={`${button} disabled:opacity-60`}>
              Send
            </button>
          </div>
          {/* The model switch is here while we compare models; remove it once one is chosen. */}
          <div role="radiogroup" aria-label="Which model answers. We are comparing two." className="mt-1 flex flex-wrap items-center gap-x-1">
            {(Object.keys(chat.models) as ChatModelKey[]).map((k) => (
              <button
                key={k}
                type="button"
                role="radio"
                aria-checked={chat.model === k}
                onClick={() => chat.setModel(k)}
                className={`${small} inline-flex min-h-11 items-center px-2 ${chat.model === k ? "font-bold text-ink underline underline-offset-4" : ""}`}
              >
                {chat.models[k].label}
              </button>
            ))}
          </div>
          <p className={small}>
            Your first conversation is free. {chat.userTurns} of {MAX_FREE_TURNS} questions used.
          </p>
        </form>
      )}
    </dialog>
  );
}
