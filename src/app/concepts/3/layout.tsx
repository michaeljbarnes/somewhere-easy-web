import Link from "next/link";
const NAV = [["Home", "/concepts/3"], ["Italy", "/concepts/3/italy"], ["Rome, handled", "/concepts/3/rome"], ["Rome vs London", "/concepts/3/compare"], ["Planner chat", "/concepts/3/chat"]] as const;
export default function C3Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="-mx-4 overflow-x-clip bg-epaper px-4 py-5 text-eink sm:rounded-[2rem] sm:px-7 sm:py-7 lg:-mx-8 lg:px-10">
      <header className="flex flex-wrap items-center justify-between gap-3 pb-4">
        <Link href="/concepts/3" className="focus:outline-none focus-visible:ring-2 focus-visible:ring-eaccent">
          <span className="text-2xl font-black tracking-tight">Somewhere Easy</span>
          <span className="ml-2 rounded-full bg-eaccent px-2.5 py-1 text-[11px] font-bold tracking-widest text-white uppercase">Set Once, Handled · 03</span>
        </Link>
        <nav aria-label="Concept 3" className="flex flex-wrap gap-1">
          {NAV.map(([label, href]) => <Link key={href} href={href} className="rounded-full px-3 py-1.5 text-sm font-bold hover:bg-eink hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-eaccent">{label}</Link>)}
        </nav>
      </header>
      {children}
      <footer className="mt-10 flex flex-wrap justify-between gap-3 border-t border-eink/10 pt-4 text-xs opacity-70">
        <span>Direction 03 — Set Once, Handled. Tell us how you travel once; we handle every plan from there.</span>
        <Link href="/concepts" className="font-semibold underline underline-offset-4">All three directions</Link>
      </footer>
    </div>
  );
}
