"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { CHAT_MODELS, DEFAULT_CHAT_MODEL, type ChatModelKey } from "@/lib/chatModels";

export interface ChatMsg {
  role: "user" | "assistant";
  content: string;
  /** The traveler's own choices, sent ahead of their first question and shown to them. */
  context?: string;
  model?: ChatModelKey;
  failed?: boolean;
}

// Same rules and storage key as the live ChatPanel: the first conversation is
// free, any later one asks for a free account.
const FREE_KEY = "se_free_chat_used";
export const MAX_FREE_TURNS = 10;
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

function load(key: string): ChatMsg[] {
  try {
    const raw = sessionStorage.getItem(key);
    return raw ? (JSON.parse(raw) as ChatMsg[]) : [];
  } catch {
    return [];
  }
}
function save(key: string, msgs: ChatMsg[]) {
  try {
    sessionStorage.setItem(key, JSON.stringify(msgs));
  } catch {}
}

/**
 * Chat state for the concept UIs. Talks to the same /api/chat as the live panel
 * and keeps the conversation for the browser tab, so it follows the traveler
 * from page to page. `?gate=1` in the URL shows the sign-up gate for review.
 */
export function usePlannerChat(slug: string, storeKey: string) {
  const key = `se_concept_chat:${storeKey}:${slug}`;
  const [msgs, setMsgs] = useState<ChatMsg[]>([]);
  const [busy, setBusy] = useState(false);
  const [gated, setGated] = useState(false);
  const [ready, setReady] = useState(false);
  const [model, setModel] = useState<ChatModelKey>(DEFAULT_CHAT_MODEL);
  const abort = useRef<AbortController | null>(null);

  useEffect(() => {
    const stored = load(key);
    setMsgs(stored);
    const forced = new URLSearchParams(window.location.search).get("gate") === "1";
    setGated(forced || (GATE_ON && stored.length === 0 && freeUsed()));
    setReady(true); // pragma: allowlist secret
    return () => abort.current?.abort();
  }, [key]);

  const userTurns = msgs.filter((m) => m.role === "user").length;

  const send = useCallback(
    async (text: string, context?: string) => {
      const q = text.trim();
      if (!q || busy || gated) return;
      if (GATE_ON && userTurns >= MAX_FREE_TURNS) {
        setGated(true); // pragma: allowlist secret
        return;
      }
      markUsed();
      const next: ChatMsg[] = [...msgs, { role: "user", content: q, context: msgs.length === 0 ? context : undefined }];
      setMsgs([...next, { role: "assistant", content: "", model }]);
      setBusy(true); // pragma: allowlist secret
      const ctrl = new AbortController();
      abort.current = ctrl;
      let done: ChatMsg[] = next;
      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "content-type": "application/json" },
          signal: ctrl.signal,
          body: JSON.stringify({
            destination: slug,
            model,
            messages: next.map((m) => ({ role: m.role, content: m.context ? `${m.context}\n\n${m.content}` : m.content })),
          }),
        });
        if (!res.ok || !res.body) throw new Error("No response");
        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let acc = "";
        for (;;) {
          const { done: end, value } = await reader.read();
          if (end) break;
          acc += decoder.decode(value, { stream: true }); // pragma: allowlist secret
          setMsgs([...next, { role: "assistant", content: acc, model }]);
        }
        if (!acc.trim()) throw new Error("Empty response");
        done = [...next, { role: "assistant", content: acc, model }];
      } catch {
        if (ctrl.signal.aborted) return;
        done = [...next, { role: "assistant", content: "Sorry, I couldn't reach the planner just now. Please try again.", failed: true }]; // pragma: allowlist secret
      } finally {
        setBusy(false);
      }
      setMsgs(done);
      save(key, done.filter((m) => !m.failed));
    },
    [busy, gated, key, model, msgs, slug, userTurns],
  );

  return { msgs, send, busy, gated, ready, model, setModel, userTurns, models: CHAT_MODELS };
}
