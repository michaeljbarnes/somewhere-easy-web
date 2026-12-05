import Link from "next/link";

const NAV = [["Home", "/concepts/1"], ["Italy", "/concepts/1/italy"], ["Rome guide", "/concepts/1/rome"], ["Rome vs London", "/concepts/1/compare"], ["Planner chat", "/concepts/1/chat"]] as const;

export default function C1Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="-mx-4 overflow-x-clip bg-vpaper px-4 py-5 text-vink sm:rounded-[2rem] sm:px-7 sm:py-7 lg:-mx-8 lg:px-10">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-vink pb-4">
        <Link href="/concepts/1" className="focus:outline-none focus-visible:ring-2 focus-visible:ring-vaccent">
          <span className="font-serif text-2xl font-bold tracking-tight">Somewhere Easy</span>
          <span className="ml-2 font-mono text-[11px] tracking-[0.2em] uppercase text-vaccent">The Verdict · 01</span>
        </Link>
        <nav aria-label="Concept 1" className="flex flex-wrap gap-1">
          {NAV.map(([label, href]) => (
            <Link key={href} href={href} className="rounded-full px-3 py-1.5 text-sm font-medium hover:bg-vink hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-vaccent">{label}</Link>
          ))}
        </nav>
      </header>
      {children}
      <footer className="mt-10 flex flex-wrap justify-between gap-3 border-t border-vink/15 pt-4 text-xs opacity-70">
        <span>Direction 01 — The Verdict. A guide should answer, not list.</span>
        <Link href="/concepts" className="font-semibold underline underline-offset-4">All three directions</Link>
      </footer>
    </div>
  );
}
