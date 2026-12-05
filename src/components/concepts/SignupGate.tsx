import Link from "next/link";

const COPY = {
  1: { shell: "bg-white ring-1 ring-vink/10", btn: "bg-vaccent text-white", input: "border-vink/20 focus:outline-vaccent", title: "Keep your verdicts.", body: "A free account keeps your Rome chat, re-judges every guide for who is traveling, and saves the shortlist you built." },
  2: { shell: "bg-dnight text-white ring-1 ring-white/10", btn: "bg-white text-dnight", input: "border-white/20 bg-white/10 text-white placeholder:text-white/50 focus:outline-white", title: "Save these three days.", body: "A free account keeps your Rome itinerary and chat together, so Day 2 is still Day 2 when you come back on your phone." },
  3: { shell: "bg-white ring-1 ring-eink/10", btn: "bg-eaccent text-white", input: "border-eink/20 focus:outline-eaccent", title: "Keep how you travel, saved.", body: "A free account remembers how you travel — weather, crowds, walking, spending — and every guide and chat plans to it, starting with this Rome trip. Set once, handled everywhere." },
} as const;

export function SignupGate({ concept, base }: { concept: 1 | 2 | 3; base: string }) {
  const c = COPY[concept];
  return (
    <div className="mx-auto max-w-md space-y-6 pt-8 pb-4">
      <div className="space-y-2 text-center">
        <p className="font-mono text-[11px] tracking-[0.25em] uppercase opacity-60">Free account · No card</p>
        <h1 className="font-serif text-4xl font-bold">One step, then keep planning.</h1>
        <p className="leading-relaxed opacity-80">Your first planner conversation was free. This keeps it.</p>
      </div>
      <form className={`space-y-4 rounded-[1.75rem] p-6 sm:p-7 ${c.shell}`} action="#" aria-label="Create a free account">
        <div><h2 className="font-serif text-2xl font-bold">{c.title}</h2><p className="mt-1 text-sm leading-relaxed opacity-85">{c.body}</p></div>
        <label className="block space-y-1 text-sm"><span className="font-medium opacity-80">Email</span>
          <input type="email" required autoComplete="email" placeholder="you@example.com" className={`w-full rounded-xl border px-4 py-3 text-base focus:outline-2 ${c.input}`} /></label>
        <button type="submit" className={`w-full rounded-full px-5 py-3 font-bold focus:outline-none focus-visible:ring-2 ${c.btn}`}>Create free account</button>
        <p className="text-center text-xs leading-relaxed opacity-70">Free forever for planning. No card. We email a sign-in link — no password to remember.</p>
        <p className="text-center text-sm"><Link href={`${base}/chat`} className="font-semibold underline underline-offset-4">Back to your Rome chat →</Link></p>
      </form>
      <ul className="space-y-2 text-sm leading-relaxed opacity-85">
        <li>✓ Your chat picks up exactly where it stopped</li><li>✓ Saved places and dates travel with you to the app</li><li>✓ When you are ready, Riva advisors can price the real trip</li>
      </ul>
    </div>
  );
}
