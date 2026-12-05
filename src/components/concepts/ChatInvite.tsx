"use client";
import Link from "next/link";
import { useRef, useState } from "react";

type Msg = { role: "user" | "assistant"; content: string };
const FALLBACK = "We’d start with October if you can — warm days, calmer streets, mid prices. Base in Monti for a first visit (Prati if you’d like it quieter), book the Colosseum and Vatican well ahead, and keep evenings for Trastevere. Tell us who’s coming and we’ll shape it around you. (Sample answer — the live planner connects on the deployed preview.)";

const T = {
  1: { invite: "border-t-2 border-b border-sup-ink/70 py-5", btn: "bg-sup-red text-white", panel: "bg-white text-sup-ink border border-sup-ink/20 shadow-2xl", ai: "bg-sup-soft", user: "bg-sup-ink text-white", gate: "bg-sup-soft" },
  2: { invite: "rounded-3xl bg-fld-sky p-5 border-2 border-dashed border-fld-green/40", btn: "bg-fld-green text-white", panel: "bg-white text-fld-ink border-2 border-fld-green/30 shadow-2xl rounded-3xl", ai: "bg-fld-paper", user: "bg-fld-green text-white", gate: "bg-fld-sun/40" },
  3: { invite: "py-5 border-t border-white/20", btn: "bg-white text-pst-night", panel: "bg-pst-night text-white border border-white/15 shadow-2xl", ai: "bg-white/10", user: "bg-white text-pst-night", gate: "bg-white/10" },
} as const;

/**
 * A small, tasteful invitation on the guide page. It opens the existing
 * planner chat (same /api/chat, same first-chat-free gate) restyled to
 * match the direction — it is not a planner app.
 */
export function ChatInvite({ concept, base, dark = false }: { concept: 1 | 2 | 3; base: string; dark?: boolean }) {
  const t = T[concept];
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [freeDone, setFreeDone] = useState(false);
  const [gated, setGated] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const openChat = () => setOpen(true); // pragma: allowlist secret

  async function send(text: string) {
    if (freeDone) { setGated(true); return; } // pragma: allowlist secret
    const q = text.trim(); if (!q || busy) return;
    const next: Msg[] = [...msgs, { role: "user", content: q }];
    setMsgs([...next, { role: "assistant", content: "" }]); setInput(""); setBusy(true); // pragma: allowlist secret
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
    <>
      <aside aria-label="Chat with us about Rome" className={t.invite}>
        <div className="flex flex-wrap items-center gap-4">
          <div className="min-w-0 flex-1">
            <h2 className="text-xl leading-snug font-bold">Want us to plan this for you?</h2>
            <p className={`mt-1 text-sm leading-relaxed ${dark ? "text-white/75" : "opacity-75"}`}>Tell us your dates and who’s coming. We’ll put the Rome trip together — tickets, bases, bookings — and you just pack. First chat is free.</p>
          </div>
          <button type="button" onClick={openChat} className={`shrink-0 rounded-full px-5 py-2.5 text-sm font-bold focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${t.btn}`}>Chat with us about Rome</button>
        </div>
      </aside>

      {open && (
        <div role="dialog" aria-modal aria-label="Chat with us about Rome" className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 sm:items-center sm:p-6" onClick={() => setOpen(false)}>
          <div className={`flex max-h-[88dvh] w-full max-w-lg flex-col overflow-hidden sm:rounded-3xl ${t.panel}`} onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between border-b border-current/10 px-5 py-4">
              <div><h2 className="font-bold">Chat with us about Rome</h2><p className="text-xs opacity-70">Friendly, unhurried. First conversation free.</p></div>
              <button type="button" onClick={() => setOpen(false)} aria-label="Close chat" className="rounded-full border border-current/20 px-3 py-1 text-sm focus:outline-none focus-visible:ring-2">Close</button>
            </div>
            <div className="space-y-3 overflow-y-auto px-5 py-4" aria-live="polite">
              {msgs.length === 0 && (
                <div className="space-y-3"><p className="text-sm leading-relaxed opacity-80">Hello — we know Rome well and we’re happy to help. What would you like to know?</p>
                  <div className="flex flex-wrap gap-2">{["When should we come?", "Where should we stay?", "Can you plan our Rome trip?"].map((s) => <button key={s} type="button" onClick={() => send(s)} className="rounded-full border border-current/25 px-3.5 py-1.5 text-sm focus:outline-none focus-visible:ring-2">{s}</button>)}</div>
                </div>
              )}
              {msgs.map((m, i) => <div key={i} className={`max-w-[88%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${m.role === "user" ? `ml-auto rounded-br-md ${t.user}` : `rounded-bl-md ${t.ai}`}`}>{m.content || (busy ? "One moment…" : "")}</div>)}
              <div ref={endRef} />
            </div>
            {gated ? (
              <div className={`mx-5 mb-5 rounded-2xl p-5 ${t.gate}`} role="dialog" aria-label="Create a free account to keep chatting">
                <h3 className="font-bold">Let’s keep going — it’s free.</h3>
                <p className="mt-1 text-sm leading-relaxed opacity-85">That first chat was on us. A free account keeps this conversation and lets us carry on planning Rome with you.</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Link href={`${base}/signup?from=chat&place=rome`} className={`rounded-full px-4 py-2 text-sm font-bold ${t.btn}`}>Create a free account</Link>
                  <Link href={`${base}/signup?mode=login`} className="rounded-full border border-current/25 px-4 py-2 text-sm font-semibold">I have an account</Link>
                </div>
              </div>
            ) : (
              <form onSubmit={(e) => { e.preventDefault(); send(input); }} className="flex gap-2 border-t border-current/10 px-4 py-3">
                <label className="sr-only" htmlFor={`invite-chat-${concept}`}>Ask about Rome</label>
                <input id={`invite-chat-${concept}`} value={input} onChange={(e) => setInput(e.target.value)} maxLength={1000} placeholder={freeDone ? "Create a free account to continue…" : "Ask about Rome…"} className="min-w-0 flex-1 rounded-full border border-current/25 bg-transparent px-4 py-2.5 text-base focus:outline-2 sm:text-sm" />
                <button type="submit" disabled={busy} className={`shrink-0 rounded-full px-4 py-2.5 text-sm font-bold disabled:opacity-50 ${t.btn}`}>{freeDone ? "Continue" : "Send"}</button>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
