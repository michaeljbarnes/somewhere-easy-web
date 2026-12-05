import Link from "next/link";
const NAV = [["Home", "/concepts/2"], ["Italy route", "/concepts/2/italy"], ["Rome in 3 days", "/concepts/2/rome"], ["Rome vs London", "/concepts/2/compare"], ["Plan with chat", "/concepts/2/chat"]] as const;
export default function C2Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="-mx-4 overflow-x-clip bg-dpaper px-4 py-5 text-dink sm:rounded-[2rem] sm:px-7 sm:py-7 lg:-mx-8 lg:px-10">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-dink/15 pb-4">
        <Link href="/concepts/2" className="focus:outline-none focus-visible:ring-2 focus-visible:ring-daccent">
          <span className="font-serif text-2xl font-bold">Somewhere Easy</span>
          <span className="ml-2 font-mono text-[11px] tracking-[0.2em] uppercase text-daccent">Three Days · 02</span>
        </Link>
        <nav aria-label="Concept 2" className="flex flex-wrap gap-1">
          {NAV.map(([label, href]) => <Link key={href} href={href} className="rounded-full px-3 py-1.5 font-mono text-xs font-medium tracking-wide hover:bg-dnight hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-daccent">{label}</Link>)}
        </nav>
      </header>
      {children}
      <footer className="mt-10 flex flex-wrap justify-between gap-3 border-t border-dink/15 pt-4 font-mono text-xs opacity-70">
        <span>Direction 02 — Three Days. People don’t plan destinations. They plan days.</span>
        <Link href="/concepts" className="font-semibold underline underline-offset-4">All three directions</Link>
      </footer>
    </div>
  );
}
