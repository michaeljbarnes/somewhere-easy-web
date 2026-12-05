"use client";

import Link from "next/link";
import { useState } from "react";
import { city, isPlaceSlug, type PlaceSlug } from "@/concepts/shared/facts";
import { conceptPaths } from "@/concepts/shared/paths";
import { usePlannerChat } from "@/concepts/shared/usePlannerChat";
import { draftLines, useDraft } from "@/concepts/board/draft";

const paths = conceptPaths(3);

export function BoardChat({ place }: { place: string }) {
  const slug: PlaceSlug = isPlaceSlug(place) ? place : "rome";
  const d = city(slug);
  const { draft } = useDraft();
  const name = draft.place ? city(draft.place).name : d.name;
  const lines = draftLines(draft, draft.place ? city(draft.place).name : undefined);
  const context = lines.length
    ? `Trip draft for ${name}. ${lines.join(". ")}. The reader is handing this draft to the planner.`
    : `No decisions settled yet. The page in front of them is ${d.name}.`;
  const chat = usePlannerChat({ slug: draft.place ?? slug, storageKey: "se-board-chat", context });
  const [text, setText] = useState(lines.length ? "What is still open in this draft?" : "");
  const target = draft.place ?? slug;

  const starters = [
    "What should I settle next?",
    `Is ${d.daysNeeded ?? "this length"} enough?`,
    "What do I need to book before I fly?",
  ];

  return (
    <section className="space-y-5" aria-labelledby="board-chat-title">
      <header className="space-y-2">
        <p className="text-xs tracking-[0.14em] text-muted uppercase">Planner</p>
        <h1 id="board-chat-title" className="text-4xl">Hand over the draft</h1>
        <p className="text-sm text-muted">The planner can see what you have settled. The first conversation is free.</p>
      </header>

      <div className="rounded-3xl border border-line bg-card p-4">
        <h2 className="text-lg">Draft for {name}</h2>
        {lines.length === 0 ? (
          <p className="mt-2 text-sm text-muted">
            Nothing is settled.{" "}
            <Link href={paths.place(slug)} className="text-sea underline">
              Start with {d.name}
            </Link>
            .
          </p>
        ) : (
          <ul className="mt-2 space-y-1 text-sm">
            {lines.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        )}
      </div>

      <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Planner model">
        {(Object.keys(chat.models) as (keyof typeof chat.models)[]).map((key) => (
          <button
            key={key}
            type="button"
            role="radio"
            aria-checked={chat.model === key}
            onClick={() => chat.setModel(key)}
            className={`rounded-full px-3 py-1.5 text-xs ${chat.model === key ? "bg-ink text-white" : "border border-line bg-card"}`}
          >
            {chat.models[key].label}
          </button>
        ))}
      </div>

      {chat.gated ? (
        <div className="space-y-3 rounded-3xl border border-sea bg-sea-soft p-4">
          <h2 className="text-2xl">Save the draft to keep going</h2>
          <p className="text-sm">The free conversation on this device is used. A free account keeps the draft and the thread.</p>
          <Link href={paths.signup(target)} className="inline-block rounded-full bg-sea px-4 py-2.5 text-sm font-medium text-white">
            Sign up free
          </Link>
          <p>
            <button type="button" onClick={chat.resetFreeChat} className="text-sm text-muted underline">
              Reset the free chat on this device
            </button>
          </p>
        </div>
      ) : (
        <>
          <div className="space-y-3" aria-live="polite">
            {chat.msgs.length === 0 && (
              <div className="flex flex-wrap gap-2">
                {starters.map((prompt) => (
                  <button key={prompt} type="button" onClick={() => chat.send(prompt)} className="rounded-full border border-line bg-card px-3 py-2 text-left text-sm">
                    {prompt}
                  </button>
                ))}
              </div>
            )}
            {chat.msgs.map((message, i) => (
              <div key={`${message.role}-${i}`} className={message.role === "user" ? "ml-6" : "mr-6"}>
                <p className={`rounded-2xl px-4 py-3 text-sm whitespace-pre-wrap ${message.role === "user" ? "bg-ink text-white" : "border border-line bg-card"}`}>
                  {message.content || (chat.busy ? "Writing…" : "")}
                </p>
                {message.role === "assistant" && message.model && (
                  <p className="mt-1 text-xs text-muted">{chat.models[message.model].label}</p>
                )}
              </div>
            ))}
            <div ref={chat.endRef} />
          </div>
          <form
            className="space-y-2"
            onSubmit={(e) => {
              e.preventDefault();
              chat.send(text);
              setText("");
            }}
          >
            <label htmlFor="board-note" className="text-sm font-medium">
              Note to the planner
            </label>
            <textarea id="board-note" value={text} onChange={(e) => setText(e.target.value)} rows={3} className="w-full rounded-2xl border border-line bg-card px-3 py-2" />
            <button type="submit" disabled={chat.busy || !text.trim()} className="rounded-full bg-sea px-4 py-2.5 text-sm font-medium text-white disabled:opacity-40">
              Send the draft
            </button>
          </form>
        </>
      )}
    </section>
  );
}
