"use client";

import Link from "next/link";
import { useState } from "react";
import { city, isPlaceSlug, type PlaceSlug } from "@/concepts/shared/facts";
import { conceptPaths } from "@/concepts/shared/paths";
import { usePlannerChat } from "@/concepts/shared/usePlannerChat";
import { useDial } from "@/concepts/dial/profile";
import { handleMeta, partyMeta, profileContext } from "@/concepts/dial/score";

const paths = conceptPaths(1);

export function DialChat({ place }: { place: string }) {
  const slug: PlaceSlug = isPlaceSlug(place) ? place : "rome";
  const d = city(slug);
  const { ready, profile } = useDial();
  const context = profileContext(ready ? profile : null, d.name);
  const chat = usePlannerChat({ slug, storageKey: "se-dial-chat", context });
  const [draft, setDraft] = useState("");
  const shown = draft || chat.input;

  const starters = [
    `What should we book before I fly to ${d.name}?`,
    `Line up ${d.daysNeeded ?? "a few"} days, and tell me what you will handle.`,
    "Where should we stay if walking is the main way around?",
  ];

  return (
    <section className="space-y-5" aria-labelledby="planner-title">
      <div className="space-y-2">
        <p className="text-xs tracking-[0.16em] text-muted uppercase">Planner</p>
        <h1 id="planner-title" className="font-serif text-4xl">
          Chat about {d.name}
        </h1>
        <p className="text-sm text-muted">The first conversation on this device is free. After that, a free account.</p>
      </div>

      <div className="rounded-2xl border border-line bg-sea-soft px-4 py-3 text-sm">
        <p className="font-medium">Already with the planner</p>
        {profile ? (
          <p>
            {partyMeta(profile.party).label}. {handleMeta(profile.handle).label}: {handleMeta(profile.handle).detail}.
          </p>
        ) : (
          <p>
            No setting yet.{" "}
            <Link href={paths.setting} className="text-sea underline">
              Set the handle
            </Link>{" "}
            and this chat will use it.
          </p>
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
            className={`rounded-full px-3 py-1.5 text-xs ${chat.model === key ? "bg-ink text-white" : "border border-line"}`}
          >
            {chat.models[key].label}
          </button>
        ))}
      </div>

      {chat.gated ? (
        <Gate slug={slug} onReset={chat.resetFreeChat} />
      ) : (
        <>
          <div className="space-y-3" aria-live="polite">
            {chat.msgs.length === 0 && (
              <div className="space-y-2">
                <p className="text-sm text-muted">Start with one of these, or write your own.</p>
                {starters.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => chat.send(prompt)}
                    className="block w-full rounded-2xl border border-line bg-card px-4 py-3 text-left text-sm"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            )}
            {chat.msgs.map((message, i) => (
              <div key={`${message.role}-${i}`} className={message.role === "user" ? "text-right" : ""}>
                <p className={`inline-block max-w-full rounded-2xl px-4 py-3 text-left text-sm whitespace-pre-wrap ${message.role === "user" ? "bg-sea text-white" : "bg-card border border-line"}`}>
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
              chat.send(shown);
              setDraft("");
            }}
          >
            <label htmlFor="dial-note" className="text-sm font-medium">
              Your note
            </label>
            <textarea
              id="dial-note"
              value={shown}
              onChange={(e) => {
                setDraft(e.target.value);
                chat.setInput(e.target.value);
              }}
              rows={3}
              className="w-full rounded-2xl border border-line bg-card px-3 py-2"
            />
            <div className="flex flex-wrap items-center gap-3">
              <button type="submit" disabled={chat.busy || !shown.trim()} className="rounded-full bg-sea px-4 py-2.5 text-sm font-medium text-white disabled:opacity-40">
                Send
              </button>
              <Link href={paths.signup(slug)} className="text-sm text-sea underline">
                Save this with a free account
              </Link>
            </div>
          </form>
        </>
      )}
    </section>
  );
}

function Gate({ slug, onReset }: { slug: string; onReset: () => void }) {
  return (
    <div className="space-y-3 rounded-3xl border border-line bg-card p-5">
      <h2 className="font-serif text-2xl">Keep planning with a free account</h2>
      <p className="text-sm text-muted">
        The free conversation on this device has been used. An account saves the setting and lets the chat continue.
      </p>
      <Link href={paths.signup(slug)} className="inline-block rounded-full bg-sea px-4 py-2.5 text-sm font-medium text-white">
        Sign up free
      </Link>
      <p>
        <button type="button" onClick={onReset} className="text-sm text-muted underline">
          Reset the free chat on this device
        </button>
      </p>
    </div>
  );
}
