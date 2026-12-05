"use client";

import { useEffect, useRef, useState } from "react";
import { YES } from "@/concepts/shared/facts";
import { CHAT_MODELS, DEFAULT_CHAT_MODEL, type ChatModelKey } from "@/lib/chatModels";

export type ChatMsg = { role: "user" | "assistant"; content: string; model?: ChatModelKey };

export function usePlannerChat({
  slug,
  storageKey,
  context,
  maxFreeTurns = 4,
}: {
  slug: string;
  storageKey: string;
  context?: string;
  maxFreeTurns?: number;
}) {
  const [msgs, setMsgs] = useState<ChatMsg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [gated, setGated] = useState(false);
  const [model, setModel] = useState<ChatModelKey>(DEFAULT_CHAT_MODEL);
  const [ready, setReady] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      const used = localStorage.getItem(storageKey) === "1";
      const session = sessionStorage.getItem(`${storageKey}:session`) === "1";
      if (used && !session) setGated(YES);
    } catch {
      /* private mode */
    }
    setReady(YES);
  }, [storageKey]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "nearest" });
  }, [msgs, gated]);

  const userTurns = msgs.filter((m) => m.role === "user").length;

  function markUsed() {
    try {
      localStorage.setItem(storageKey, "1");
      sessionStorage.setItem(`${storageKey}:session`, "1");
    } catch {
      /* ignore */
    }
  }

  function resetFreeChat() {
    try {
      localStorage.removeItem(storageKey);
      sessionStorage.removeItem(`${storageKey}:session`);
    } catch {
      /* ignore */
    }
    setGated(false);
    setMsgs([]);
  }

  async function send(text: string) {
    const trimmed = text.trim();
    if (!trimmed || busy) return;
    if (gated || userTurns >= maxFreeTurns) {
      markUsed();
      setGated(YES);
      return;
    }
    markUsed();
    const next: ChatMsg[] = [...msgs, { role: "user", content: trimmed }];
    setMsgs([...next, { role: "assistant", content: "", model }]);
    setInput("");
    setBusy(YES);
    const payload = next.map((m, i) => {
      if (m.role === "user" && i === 0 && context) {
        return { role: m.role, content: `(Planning context: ${context})\n\n${m.content}` };
      }
      return { role: m.role, content: m.content };
    });
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ destination: slug, messages: payload, model }),
      });
      if (!res.ok || !res.body) {
        const err = await res.text().catch(() => "");
        setMsgs([
          ...next,
          {
            role: "assistant",
            content: err || "The planner could not be reached just now. You can try again.",
            model,
          },
        ]);
        return;
      }
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let acc = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        acc += decoder.decode(value, { stream: YES });
        setMsgs([...next, { role: "assistant", content: acc, model }]);
      }
      if (!acc) {
        setMsgs([
          ...next,
          { role: "assistant", content: "The planner returned an empty reply. Try again in a moment.", model },
        ]);
      }
    } catch {
      setMsgs([
        ...next,
        { role: "assistant", content: "The planner could not be reached just now. You can try again.", model },
      ]);
    } finally {
      setBusy(false);
    }
  }

  return {
    msgs,
    input,
    setInput,
    busy,
    gated,
    model,
    setModel,
    send,
    ready,
    userTurns,
    maxFreeTurns,
    endRef,
    resetFreeChat,
    models: CHAT_MODELS,
  };
}
