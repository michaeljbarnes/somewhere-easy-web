"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { CHAT_MODELS, DEFAULT_CHAT_MODEL, type ChatModelKey } from "@/lib/chatModels";

type Msg = { role: "user" | "assistant"; content: string; model?: ChatModelKey };

const FREE_KEY = "se_free_chat_used";
const MAX_FREE_TURNS = 10;
// Preview builds can turn the sign-up gate off so the team can test freely.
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

export function ChatPanel({ slug, name }: { slug: string; name: string }) {
  const [open, setOpen] = useState(false);
  const [gated, setGated] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [model, setModel] = useState<ChatModelKey>(DEFAULT_CHAT_MODEL);
  const endRef = useRef<HTMLDivElement>(null);

  // The first conversation is free. Any later one asks for a free account.
  useEffect(() => {
    if (GATE_ON && open && msgs.length === 0 && freeUsed()) setGated(true);
  }, [open, msgs.length]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [msgs]);

  const userTurns = msgs.filter((m) => m.role === "user").length;

  async function send(text: string) {
    if (!text.trim() || busy) return;
    if (GATE_ON && userTurns >= MAX_FREE_TURNS) {
      setGated(true);
      return;
    }
    markUsed();
    const next: Msg[] = [...msgs, { role: "user", content: text.trim() }];
    setMsgs([...next, { role: "assistant", content: "", model }]);
    setInput("");
    setBusy(true);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ destination: slug, messages: next.map(({ role, content }) => ({ role, content })), model }),
      });
      if (!res.body) throw new Error("No response");
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let acc = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        acc += decoder.decode(value, { stream: true });
        setMsgs([...next, { role: "assistant", content: acc, model }]);
      }
    } catch {
      setMsgs([...next, { role: "assistant", content: "Sorry, I couldn't reach the planner just now. Please try again." }]);
    } finally {
      setBusy(false);
    }
  }

  const starters = [`When is the best time to visit ${name}?`, `Plan 3 easy days in ${name}`, `Where should we stay with kids?`];

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="fixed right-4 bottom-4 z-20 rounded-full bg-sea px-5 py-3 font-medium text-white shadow-lg hover:opacity-90 sm:right-6 sm:bottom-6"
      >
        Chat about {name}
      </button>
    );
  }

  return (
    <div
      role="dialog"
      aria-label={`Chat about ${name}`}
      className="fixed inset-x-0 bottom-0 z-30 flex h-[80dvh] flex-col rounded-t-2xl border border-line bg-card shadow-2xl sm:inset-x-auto sm:right-6 sm:bottom-6 sm:h-[560px] sm:w-[400px] sm:rounded-2xl"
    >
      <div className="flex items-center justify-between border-b border-line px-4 py-3">
        <div>
          <div className="font-serif text-lg font-semibold">Chat about {name}</div>
          {/* Model switch is here while we compare models; remove once one is chosen. */}
          <div className="mt-1 flex gap-1" role="radiogroup" aria-label="Chat model">
            {(Object.keys(CHAT_MODELS) as ChatModelKey[]).map((k) => (
              <button
                key={k}
                type="button"
                role="radio"
                aria-checked={model === k}
                onClick={() => setModel(k)}
                className={`rounded-full px-2 py-0.5 text-xs ${model === k ? "bg-sea text-white" : "border border-line text-muted"}`}
              >
                {CHAT_MODELS[k].label}
              </button>
            ))}
          </div>
        </div>
        <button type="button" onClick={() => setOpen(false)} className="rounded-md px-2 py-1 text-muted hover:bg-paper" aria-label="Close chat">
          ✕
        </button>
      </div>

      {gated ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-3 p-6 text-center">
          <h3 className="text-xl">Keep planning with a free account</h3>
          <p className="text-sm text-muted">
            Your first chat is on us. Sign up free to keep chatting, save your ideas and pick up where you left off.
          </p>
          <Link href={`/signup?next=chat&destination=${slug}`} className="rounded-full bg-sea px-5 py-2 font-medium text-white">
            Sign up free
          </Link>
          <Link href="/signup?mode=login" className="text-sm text-sea underline">
            I already have an account
          </Link>
        </div>
      ) : (
        <>
          <div className="flex-1 space-y-3 overflow-y-auto p-4">
            {msgs.length === 0 && (
              <div className="space-y-2">
                <p className="text-sm text-muted">Ask anything about planning a trip to {name}.</p>
                {starters.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => send(s)}
                    className="block w-full rounded-lg border border-line px-3 py-2 text-left text-sm hover:border-sea"
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}
            {msgs.map((m, i) => (
              <div
                key={i}
                className={`max-w-[85%] rounded-2xl px-3 py-2 text-sm whitespace-pre-wrap ${
                  m.role === "user" ? "ml-auto bg-sea text-white" : "bg-paper text-ink"
                }`}
              >
                {m.role === "assistant" && m.model && (
                  <span className="mb-0.5 block text-[10px] font-medium uppercase tracking-wide text-muted">
                    {CHAT_MODELS[m.model].label}
                  </span>
                )}
                {m.content || (busy ? "…" : "")}
              </div>
            ))}
            <div ref={endRef} />
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              send(input);
            }}
            className="flex gap-2 border-t border-line p-3"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={`Ask about ${name}`}
              maxLength={1000}
              className="min-w-0 flex-1 rounded-full border border-line px-4 py-2 text-base focus:outline-2 sm:text-sm focus:outline-sea"
            />
            <button type="submit" disabled={busy} className="rounded-full bg-sea px-4 py-2 text-sm font-medium text-white disabled:opacity-50">
              Send
            </button>
          </form>
        </>
      )}
    </div>
  );
}
