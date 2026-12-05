import Link from "next/link";
const NAV = [["Guides", "/concepts/1"], ["Italy", "/concepts/1/italy"], ["Rome", "/concepts/1/rome"], ["Rome vs London", "/concepts/1/compare"]] as const;
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="-mx-4 overflow-x-clip bg-sup-paper px-4 py-5 text-sup-ink sm:px-7 lg:-mx-8 lg:px-10">
      <header>
        <div className="flex items-center justify-between border-b-4 border-double border-sup-ink/80 pb-3">
          <Link href="/concepts/1" className="font-serif text-2xl font-black tracking-tight focus:outline-none focus-visible:ring-2 focus-visible:ring-sup-red">Somewhere Easy</Link>
          <p className="hidden font-serif text-sm italic sm:block">The Sunday travel supplement · Est. for slow mornings</p>
          <span className="bg-sup-red px-2 py-1 font-serif text-xs font-bold text-white uppercase">Guides</span>
        </div>
        <nav aria-label="Sunday Supplement" className="flex flex-wrap gap-x-5 gap-y-1 border-b border-sup-ink/20 py-2.5 text-[13px] font-bold tracking-[0.14em] uppercase">
          {NAV.map(([l, h]) => <Link key={h} href={h} className="hover:text-sup-red focus:outline-none focus-visible:ring-2 focus-visible:ring-sup-red">{l}</Link>)}
          <Link href="/concepts" className="ml-auto font-normal normal-case opacity-60 underline">All directions</Link>
        </nav>
      </header>
      {children}
      <footer className="mt-12 border-t border-sup-ink/20 pt-4 pb-2 text-xs text-sup-muted">
        <p className="font-serif text-base text-sup-ink italic">Somewhere Easy — we take the hassle out of planning and booking, so all you take is the trip.</p>
        <p className="mt-2">Direction 01 · The Sunday Supplement. References: Condé Nast Traveler (section order and card rails), AFAR (plain-language questions), SUITCASE (home rhythm), Cereal (whitespace).</p>
      </footer>
    </div>
  );
}
