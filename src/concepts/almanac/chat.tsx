"use client";

import Link from "next/link";
import { useState } from "react";
import { city, isPlaceSlug, type PlaceSlug } from "@/concepts/shared/facts";
import { conceptPaths } from "@/concepts/shared/paths";
import { usePlannerChat } from "@/concepts/shared/usePlannerChat";

const paths = conceptPaths(2);

export function AlmanacChat({ place, passage, chapter }: { place: string; passage?: string; chapter?: string }) {
  const slug: PlaceSlug = isPlaceSlug(place) ? place : "rome";
  const d = city(slug);
  const quoted = passage?.trim() ?? "";
  const context = [
    `Place: ${d.name}.`,
    chapter ? `Chapter: ${chapter}.` : "",
    quoted ? `The reader asked about this passage: ${quoted}` : "",
  ]
    .filter(Boolean)
    .join(" ");
  const chat = usePlannerChat({ slug, storageKey: "se-almanac-chat", context });
  const [text, setText] = useState(quoted ? "Can you say more about this?" : "");

  const starters = [
    `When should we book ${d.name}?`,
    `Where should I stay for ${d.daysNeeded ?? "a few"} days?`,
    "What should I book before I fly?",
  ];

  return (
    <section className="mx-auto max-w-xl space-y-6" aria-labelledby="letter-title">
      <header className="space-y-2 border-b border-line pb-4">
        <p className="font-sans text-xs tracking-[0.16em] text-muted uppercase">Correspondence</p>
        <h1 id="letter-title" className="text-4xl">
          A note about {d.name}
        </h1>
        <p className="font-sans text-sm text-muted">The first letter is free. The next ones wait for a free account.</p>
      </header>

      {quoted && (
        <blockquote className="border-l-2 border-sea pl-4 text-lg leading-relaxed">
          {quoted}
          <footer className="mt-2 font-sans text-xs tracking-wide text-muted uppercase">From the {chapter || d.name} page</footer>
        </blockquote>
      )}

      <div className="flex flex-wrap gap-2 font-sans" role="radiogroup" aria-label="Planner model">
        {(Object.keys(chat.models) as (keyof typeof chat.models)[]).map((key) => (
          <button
            key={key}
            type="button"
            role="radio"
            aria-checked={chat.model === key}
            onClick={() => chat.setModel(key)}
            className={`rounded-full px-3 py-1 text-xs ${chat.model === key ? "bg-sea text-white" : "border border-line"}`}
          >
            {chat.models[key].label}
          </button>
        ))}
      </div>

      {chat.gated ? (
        <div className="space-y-3">
          <h2 className="text-3xl">The free letter has been used</h2>
          <p className="leading-relaxed">A free account keeps the thread and lets you write again.</p>
          <Link href={paths.signup(slug)} className="font-sans text-sm text-sea underline">
            Sign up free
          </Link>
          <p>
            <button type="button" onClick={chat.resetFreeChat} className="font-sans text-xs text-muted underline">
              Reset the free letter on this device
            </button>
          </p>
        </div>
      ) : (
        <>
          <div className="space-y-6" aria-live="polite">
            {chat.msgs.length === 0 && !quoted && (
              <ul className="space-y-2">
                {starters.map((prompt) => (
                  <li key={prompt}>
                    <button type="button" onClick={() => chat.send(prompt)} className="text-left text-sea underline">
                      {prompt}
                    </button>
                  </li>
                ))}
              </ul>
            )}
            {chat.msgs.map((message, i) => (
              <article key={`${message.role}-${i}`} className="space-y-1">
                <p className="font-sans text-xs tracking-[0.14em] text-muted uppercase">
                  {message.role === "user" ? "You" : "The planner"}
                </p>
                <p className="leading-relaxed whitespace-pre-wrap">{message.content || (chat.busy ? "Writing…" : "")}</p>
                {message.role === "assistant" && message.model && (
                  <p className="font-sans text-xs text-muted">{chat.models[message.model].label}</p>
                )}
              </article>
            ))}
            <div ref={chat.endRef} />
          </div>
          <form
            className="space-y-3 border-t border-line pt-4"
            onSubmit={(e) => {
              e.preventDefault();
              chat.send(text);
              setText("");
            }}
          >
            <label htmlFor="alma-note" className="font-sans text-sm">
              Your note
            </label>
            <textarea
              id="alma-note"
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={4}
              className="w-full border border-line bg-card px-3 py-2 leading-relaxed"
            />
            <div className="flex flex-wrap items-center gap-4">
              <button type="submit" disabled={chat.busy || !text.trim()} className="font-sans rounded-full bg-sea px-4 py-2 text-sm text-white disabled:opacity-40">
                Send
              </button>
              <Link href={paths.signup(slug)} className="font-sans text-sm text-sea underline">
                Save the correspondence
              </Link>
            </div>
          </form>
        </>
      )}
    </section>
  );
}
