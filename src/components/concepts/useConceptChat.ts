"use client";

import { useCallback, useEffect, useState } from "react";
import { CHAT_MODELS, DEFAULT_CHAT_MODEL, type ChatModelKey } from "@/lib/chatModels";
import { buildGroundedPreviewReply } from "./shared";

export interface ConceptChatMsg {
  role: "user" | "assistant";
  content: string;
  model?: ChatModelKey;
  source?: "live" | "preview";
}

const MAX_FREE_TURNS = 4;

export function useConceptChat(opts: {
  destinationSlug: string;
  contextNote?: string;
  storageKey: string;
}) {
  const { destinationSlug, contextNote, storageKey } = opts;
  const [msgs, setMsgs] = useState<ConceptChatMsg[]>([]);
  const [input, setInput] = useState("");
  const [status, setStatus] = useState<"idle" | "busy">("idle");
  const [model, setModel] = useState<ChatModelKey>(DEFAULT_CHAT_MODEL);
  const [gateState, setGateState] = useState<"open" | "gated">("open");
  const [sessionState, setSessionState] = useState<"fresh" | "returning">("fresh");

  const busy = status === "busy";
  const gated = gateState === "gated";
  const hasPriorFreeSession = sessionState === "returning";

  const setGated = useCallback((next: boolean) => {
    setGateState(next ? "gated" : "open");
  }, []);

  useEffect(() => {
    try {
      setSessionState(localStorage.getItem(storageKey) === "1" ? "returning" : "fresh");
    } catch {
      setSessionState("fresh");
    }
  }, [storageKey]);

  const userTurns = msgs.filter((m) => m.role === "user").length;
  const turnsLeft = Math.max(0, MAX_FREE_TURNS - userTurns);

  const triggerGate = useCallback(() => {
    setGateState("gated");
  }, []);

  const resumeFreePreview = useCallback(() => {
    setGateState("open");
    try {
      localStorage.removeItem(storageKey);
    } catch {}
    setSessionState("fresh");
  }, [storageKey]);

  const startSecondChat = useCallback(() => {
    try {
      localStorage.setItem(storageKey, "1");
    } catch {}
    setSessionState("returning");
    setGateState("gated");
  }, [storageKey]);

  const send = useCallback(
    async (rawText: string) => {
      const text = rawText.trim();
      if (!text || busy) return;

      if (userTurns >= MAX_FREE_TURNS) {
        setGateState("gated");
        return;
      }

      try {
        localStorage.setItem(storageKey, "1");
      } catch {}

      const next: ConceptChatMsg[] = [...msgs, { role: "user", content: text }];
      setMsgs([...next, { role: "assistant", content: "", model }]);
      setInput("");
      setStatus("busy");

      const apiMessages = next.map(({ role, content }, idx) => ({
        role,
        content: idx === 0 && contextNote ? `[Trip context: ${contextNote}]\n${content}` : content,
      }));

      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            destination: destinationSlug,
            messages: apiMessages,
            model,
          }),
        });

        if (!res.ok || !res.body) throw new Error("Chat unavailable");

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let acc = "";
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          acc += decoder.decode(value, { stream: !done });
          if (!acc.startsWith("The chat isn't connected yet")) {
            setMsgs([...next, { role: "assistant", content: acc, model }]);
          }
        }

        if (acc.startsWith("The chat isn't connected yet")) {
          const grounded = buildGroundedPreviewReply(destinationSlug, text, contextNote);
          setMsgs([...next, { role: "assistant", content: grounded, model, source: "preview" }]);
        } else {
          setMsgs([...next, { role: "assistant", content: acc, model }]);
        }
      } catch {
        const grounded = buildGroundedPreviewReply(destinationSlug, text, contextNote);
        setMsgs([...next, { role: "assistant", content: grounded, model, source: "preview" }]);
      } finally {
        setStatus("idle");
      }
    },
    [busy, contextNote, destinationSlug, model, msgs, storageKey, userTurns],
  );

  return {
    msgs,
    input,
    setInput,
    busy,
    model,
    setModel,
    gated,
    setGated,
    hasPriorFreeSession,
    userTurns,
    turnsLeft,
    maxFreeTurns: MAX_FREE_TURNS,
    send,
    triggerGate,
    resumeFreePreview,
    startSecondChat,
    models: CHAT_MODELS,
  };
}
