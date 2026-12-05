import Link from "next/link";

const COPY = {
  1: { card: "border border-sup-ink/20 bg-white p-7", btn: "bg-sup-red text-white", title: "Keep reading — and let us keep planning.", body: "A free account saves this conversation and your Rome notes, so you can pick up exactly where you left off." },
  2: { card: "rounded-3xl border-2 border-dashed border-fld-green/40 bg-white p-7", btn: "bg-fld-green text-white", title: "Keep this trip in your notebook.", body: "A free account keeps your Rome chat and the places you’ve been reading about, all in one friendly place." },
  3: { card: "bg-pst-night text-white p-7 sm:rounded-3xl", btn: "bg-white text-pst-night", title: "Hold onto this Rome.", body: "A free account keeps this conversation and your saved places, so Rome is waiting whenever you come back to it." },
} as const;

export function SignupGate({ concept, base }: { concept: 1 | 2 | 3; base: string }) {
  const c = COPY[concept];
  return (
    <div className="mx-auto max-w-md space-y-6 py-8">
      <div className="space-y-2 text-center">
        <p className="text-xs font-bold tracking-[0.2em] uppercase opacity-60">Free account · No card</p>
        <h1 className="text-4xl leading-tight font-bold">Lovely — let’s keep your Rome close.</h1>
        <p className="leading-relaxed opacity-75">Your first chat was free. This just keeps it safe.</p>
      </div>
      <form className={`space-y-4 ${c.card}`} action="#" aria-label="Create a free account">
        <div><h2 className="text-2xl leading-snug font-bold">{c.title}</h2><p className="mt-1 text-sm leading-relaxed opacity-80">{c.body}</p></div>
        <label className="block space-y-1 text-sm"><span className="font-medium opacity-80">Email</span>
          <input type="email" required autoComplete="email" placeholder="you@example.com" className="w-full rounded-xl border border-current/25 bg-transparent px-4 py-3 text-base focus:outline-2" /></label>
        <button type="submit" className={`w-full rounded-full px-5 py-3 font-bold focus:outline-none focus-visible:ring-2 ${c.btn}`}>Create my free account</button>
        <p className="text-center text-xs leading-relaxed opacity-70">We’ll email you a sign-in link — no password to remember. Free for planning, always.</p>
        <p className="text-center text-sm"><Link href={`${base}/rome`} className="font-semibold underline underline-offset-4">Back to the Rome guide →</Link></p>
      </form>
      <ul className="space-y-2 text-sm leading-relaxed opacity-85">
        <li>✓ Your chat picks up exactly where it stopped</li>
        <li>✓ Places you’ve read about, saved in one place</li>
        <li>✓ When you’re ready, we can handle the bookings too</li>
      </ul>
    </div>
  );
}
