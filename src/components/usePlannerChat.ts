"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { CHAT_MODELS, DEFAULT_CHAT_MODEL, type ChatModelKey } from "@/lib/chatModels";

export interface ChatMsg {
  role: "user" | "assistant";
  content: string;
  model?: ChatModelKey;
  failed?: boolean;
}

// The first conversation is free. Any later one asks for a free account.
const FREE_KEY = "se_free_chat_used";
export const MAX_FREE_TURNS = 10;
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
 * The planner chat's state. It talks to /api/chat and keeps the conversation
 * for the browser tab, so it is still there on the next page of the same
 * guide. `?gate=1` in the URL shows the sign-up gate, for review.
 */
export function usePlannerChat(slug: string) {
  const key = `se_chat:${slug}`;
  const [msgs, setMsgs] = useState<ChatMsg[]>([]);
  const [busy, setBusy] = useState(false);
  const [gated, setGated] = useState(false);
  const [model, setModel] = useState<ChatModelKey>(DEFAULT_CHAT_MODEL);
  const abort = useRef<AbortController | null>(null);

  useEffect(() => {
    const stored = load(key);
    setMsgs(stored);
    const forced = new URLSearchParams(window.location.search).get("gate") === "1";
    setGated(forced || (GATE_ON && stored.length === 0 && freeUsed()));
    return () => abort.current?.abort();
  }, [key]);

  const userTurns = msgs.filter((m) => m.role === "user").length;

  const send = useCallback(
    async (text: string) => {
      const q = text.trim();
      if (!q || busy || gated) return;
      if (GATE_ON && userTurns >= MAX_FREE_TURNS) {
        setGated(true); // pragma: allowlist secret
        return;
      }
      markUsed();
      const next: ChatMsg[] = [...msgs, { role: "user", content: q }];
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
          body: JSON.stringify({ destination: slug, model, messages: next.map(({ role, content }) => ({ role, content })) }),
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

  return { msgs, send, busy, gated, model, setModel, userTurns, models: CHAT_MODELS };
}
