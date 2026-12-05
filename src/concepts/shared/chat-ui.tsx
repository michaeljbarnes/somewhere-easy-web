"use client";

import Link from "next/link";
import { useState } from "react";
import { YES, city, isPlaceSlug } from "@/concepts/shared/facts";
import { conceptPaths, type ConceptId } from "@/concepts/shared/paths";
import { usePlannerChat } from "@/concepts/shared/usePlannerChat";

export function GuideChat({ concept, place }: { concept: ConceptId; place: string }) {
  const slug = isPlaceSlug(place) ? place : "rome";
  const d = city(slug);
  const paths = conceptPaths(concept);
  const chat = usePlannerChat({
    slug,
    storageKey: `se-guide-${concept}-chat`,
    context: `The reader is on the ${d.name} guide and asked us to help plan the trip. Handle bookings and decisions for them. Do not score the destination.`,
  });
  const [text, setText] = useState("");
  const starters = [
    `What should we book before I fly to ${d.name}?`,
    `Where should we stay for ${d.daysNeeded ?? "a few"} days?`,
    "When would you send us?",
  ];

  return (
    <section className="mx-auto max-w-xl space-y-6 px-4 py-8" aria-labelledby="guide-chat-title">
      <header className="space-y-2">
        <p className="text-xs tracking-[0.18em] text-muted uppercase">Chat with us</p>
        <h1 id="guide-chat-title" className="text-4xl">About {d.name}</h1>
        <p className="text-muted">The first conversation on this device is free. After that, a free account keeps it going.</p>
      </header>
      <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Planner model">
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
        <div className="space-y-3 border border-line bg-card p-5">
          <h2 className="text-2xl">Keep going with a free account</h2>
          <p className="text-sm text-muted">Your free chat on this device has been used.</p>
          <Link href={paths.signup(slug)} className="inline-block bg-sea px-4 py-2.5 text-sm text-white">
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
            {chat.msgs.length === 0 &&
              starters.map((prompt) => (
                <button key={prompt} type="button" onClick={() => chat.send(prompt)} className="block w-full border border-line bg-card px-4 py-3 text-left text-sm">
                  {prompt}
                </button>
              ))}
            {chat.msgs.map((message, i) => (
              <div key={`${message.role}-${i}`}>
                <p className={`px-4 py-3 text-sm whitespace-pre-wrap ${message.role === "user" ? "bg-sea text-white" : "border border-line bg-card"}`}>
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
            onSubmit={(event) => {
              event.preventDefault();
              chat.send(text);
              setText("");
            }}
          >
            <label htmlFor="guide-note" className="text-sm font-medium">Your note</label>
            <textarea id="guide-note" value={text} onChange={(event) => setText(event.target.value)} rows={3} className="w-full border border-line bg-card px-3 py-2" />
            <button type="submit" disabled={chat.busy || !text.trim()} className="bg-sea px-4 py-2.5 text-sm text-white disabled:opacity-40">
              Send
            </button>
          </form>
        </>
      )}
    </section>
  );
}

export function GuideSignup({ concept, place }: { concept: ConceptId; place: string }) {
  const slug = isPlaceSlug(place) ? place : "rome";
  const d = city(slug);
  const paths = conceptPaths(concept);
  const [done, setDone] = useState(false);

  return (
    <div className="mx-auto max-w-md space-y-5 px-4 py-10">
      <p className="text-xs tracking-[0.18em] text-muted uppercase">Free account</p>
      <h1 className="text-4xl">Keep planning {d.name}</h1>
      <p className="text-muted">The first chat is free. An account is how the next one stays with you.</p>
      {done ? (
        <p className="border border-line bg-card p-4 text-sm">Accounts are not open in this preview, so nothing was sent.</p>
      ) : (
        <form
          className="space-y-3"
          onSubmit={(event) => {
            event.preventDefault();
            setDone(YES);
          }}
        >
          <label htmlFor="guide-email" className="block space-y-1 text-sm">
            <span>Email</span>
            <input id="guide-email" type="email" required autoComplete="email" className="w-full border border-line bg-card px-3 py-2" />
          </label>
          <button type="submit" className="w-full bg-sea px-4 py-3 text-sm text-white">Continue</button>
          <p className="text-xs text-muted">No card. Sign-in is the next build.</p>
        </form>
      )}
      <p>
        <Link href={paths.chat(slug)} className="text-sm underline">Back to the chat</Link>
      </p>
    </div>
  );
}
