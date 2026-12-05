"use client";
import Link from "next/link";
import { useRef, useState } from "react";

type Msg = { role: "user" | "assistant"; content: string };
type Theme = {
  wrap: string; bubbleUser: string; bubbleAi: string; button: string; chip: string; gate: string; input: string;
};
const THEMES: Record<1 | 2 | 3, Theme> = {
  1: { wrap: "border-vink/15 bg-white text-vink shadow-[0_20px_60px_rgba(27,36,32,0.12)]", bubbleUser: "bg-vpine text-white", bubbleAi: "bg-vpaper text-vink", button: "bg-vaccent text-white", chip: "border-vink/20 hover:border-vaccent hover:text-vaccent", gate: "bg-vsoft text-vink", input: "border-vink/20 focus:outline-vaccent" },
  2: { wrap: "border-white/10 bg-dnight text-white shadow-[0_20px_60px_rgba(12,26,46,0.45)]", bubbleUser: "bg-daccent text-white", bubbleAi: "bg-white/10 text-white", button: "bg-white text-dnight", chip: "border-white/25 hover:border-white hover:bg-white/10", gate: "bg-dsun text-white", input: "border-white/20 bg-white/10 text-white placeholder:text-white/50 focus:outline-white" },
  3: { wrap: "border-eink/10 bg-white text-eink shadow-[0_20px_60px_rgba(49,19,94,0.14)]", bubbleUser: "bg-eaccent text-white", bubbleAi: "bg-epaper text-eink", button: "bg-eaccent text-white", chip: "border-eink/20 hover:border-eaccent hover:text-eaccent", gate: "bg-esoft text-eink", input: "border-eink/20 focus:outline-eaccent" },
};

const FALLBACK =
  "Handled like this: we’d put you in Rome in October — warm days, calmer streets, mid prices. We’d book the Colosseum and Vatican 2 to 4 weeks ahead, base you in Monti or Prati, and plan one big sight each morning. You just pick rough dates. (Sample answer — the live planner connects on the deployed preview.)";

/**
 * Real planner chat for the concepts: streams from the existing /api/chat,
 * falls back to a labelled sample answer when the gateway is unreachable,
 * and shows the sign-up gate after the first free conversation.
 */
export function ConceptChat({ concept, base, place = "Rome", starters }: { concept: 1 | 2 | 3; base: string; place?: string; starters: string[] }) {
  const t = THEMES[concept];
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [gated, setGated] = useState(false);
  const [freeDone, setFreeDone] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const userTurns = msgs.filter((m) => m.role === "user").length;

  async function send(text: string) {
    if (freeDone) { setGated(true); return; } // pragma: allowlist secret
    const q = text.trim();
    if (!q || busy) return;
    const next: Msg[] = [...msgs, { role: "user", content: q }];
    setMsgs([...next, { role: "assistant", content: "" }]);
    setInput(""); setBusy(true); // pragma: allowlist secret
    try {
      const res = await fetch("/api/chat", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ destination: "rome", messages: next, model: "neon" }) });
      if (!res.body) throw new Error("no body");
      const reader = res.body.getReader(); const dec = new TextDecoder(); let acc = "";
      for (;;) { const { done, value } = await reader.read(); if (done) break; acc += dec.decode(value, { stream: true }); setMsgs([...next, { role: "assistant", content: acc }]); } // pragma: allowlist secret
      if (!acc.trim()) throw new Error("empty");
    } catch { setMsgs([...next, { role: "assistant", content: FALLBACK }]); }
    finally { setBusy(false); setFreeDone(true); endRef.current?.scrollIntoView({ block: "nearest" }); } // pragma: allowlist secret
  }

  return (
    <section aria-label={`Chat about ${place}`} className={`overflow-hidden rounded-[1.75rem] border ${t.wrap}`}>
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-current/10 px-5 py-4">
        <div>
          <h2 className="text-lg font-bold">Chat about {place}</h2>
          <p className="text-xs opacity-70">First conversation free · No card · {userTurns > 0 ? "1 free conversation used" : "Ask one thing, properly answered"}</p>
        </div>
        <span className="rounded-full border border-current/20 px-3 py-1 font-mono text-[11px] tracking-widest uppercase">Planner</span>
      </div>

      <div className="max-h-[26rem] space-y-3 overflow-y-auto px-5 py-5" aria-live="polite">
        {msgs.length === 0 && (
          <div className="space-y-3">
            <p className="max-w-prose text-sm leading-relaxed opacity-80">Ask anything about {place}. Start with one of these, or write your own.</p>
            <div className="flex flex-wrap gap-2">
              {starters.map((s) => (
                <button key={s} type="button" onClick={() => send(s)} className={`rounded-full border px-4 py-2 text-left text-sm font-medium focus:outline-none focus-visible:ring-2 ${t.chip}`}>{s}</button>
              ))}
            </div>
          </div>
        )}
        {msgs.map((m, i) => (
          <div key={i} className={`max-w-[88%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap sm:max-w-[80%] ${m.role === "user" ? `ml-auto rounded-br-md ${t.bubbleUser}` : `rounded-bl-md ${t.bubbleAi}`}`}>
            {m.content || (busy ? "Thinking…" : "")}
          </div>
        ))}
        <div ref={endRef} />
      </div>

      {gated ? (
        <div className={`mx-5 mb-5 rounded-2xl p-5 ${t.gate}`} role="dialog" aria-label="Sign up to keep chatting">
          <h3 className="text-lg font-bold">That was your free conversation.</h3>
          <p className="mt-1 max-w-prose text-sm leading-relaxed opacity-90">Keep it — and keep chatting — with a free account. Your Rome chat, your shortlist and your dates stay right where you left them.</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link href={`${base}/signup?from=chat&place=rome`} className={`rounded-full px-5 py-2.5 text-sm font-bold focus:outline-none focus-visible:ring-2 ${t.button}`}>Continue free — create account</Link>
            <Link href={`${base}/signup?mode=login`} className="rounded-full border border-current/25 px-5 py-2.5 text-sm font-semibold">I have an account</Link>
          </div>
          <p className="mt-3 text-xs opacity-70">Free account. No card. Unsubscribe or delete any time.</p>
        </div>
      ) : (
        <form onSubmit={(e) => { e.preventDefault(); send(input); }} className="flex gap-2 border-t border-current/10 px-4 py-4">
          <label className="sr-only" htmlFor={`chat-input-${concept}`}>Ask about {place}</label>
          <input id={`chat-input-${concept}`} value={input} onChange={(e) => setInput(e.target.value)} maxLength={1000} placeholder={freeDone ? "Create a free account to continue…" : `Ask about ${place}…`} className={`min-w-0 flex-1 rounded-full border px-4 py-2.5 text-base focus:outline-2 sm:text-sm ${t.input}`} />
          <button type="submit" disabled={busy} className={`shrink-0 rounded-full px-5 py-2.5 text-sm font-bold disabled:opacity-50 focus:outline-none focus-visible:ring-2 ${t.button}`}>{freeDone ? "Continue" : "Send"}</button>
        </form>
      )}
      {freeDone && !gated && <p className="px-5 pb-4 text-xs opacity-70">Free conversation complete. Send one more message to see the sign-up gate, exactly as a reader would.</p>}
    </section>
  );
}
