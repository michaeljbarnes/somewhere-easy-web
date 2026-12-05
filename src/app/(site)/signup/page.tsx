import type { Metadata } from "next";

export const metadata: Metadata = { title: "Sign up free", robots: { index: false } };

export default function Signup() {
  return (
    <div className="mx-auto max-w-md space-y-6 py-10">
      <div className="space-y-2 text-center">
        <h1 className="text-3xl">Plan with a free account</h1>
        <p className="text-muted">Keep chatting with the planner, save places and review your trips.</p>
      </div>
      {/* Accounts are not wired up yet; this is the screen the chat and reviews send people to. */}
      <form className="space-y-3 rounded-xl border border-line bg-card p-6" action="#">
        <label className="block space-y-1 text-sm">
          <span className="text-muted">Email</span>
          <input type="email" required className="w-full rounded-md border border-line px-3 py-2" placeholder="you@example.com" />
        </label>
        <button type="submit" className="w-full rounded-full bg-sea px-4 py-2.5 font-medium text-white">
          Continue
        </button>
        <p className="text-center text-xs text-muted">Free. No card needed. Sign-in is coming in the next build.</p>
      </form>
    </div>
  );
}
