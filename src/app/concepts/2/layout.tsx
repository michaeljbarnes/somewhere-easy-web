import Link from "next/link";
const NAV = [["Field guides", "/concepts/2"], ["Italy", "/concepts/2/italy"], ["Rome notes", "/concepts/2/rome"], ["Rome or London?", "/concepts/2/compare"]] as const;
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="-mx-4 overflow-x-clip bg-fld-paper px-4 py-5 text-fld-ink sm:rounded-[2rem] sm:px-7 lg:-mx-8 lg:px-10">
      <header className="rounded-3xl bg-fld-green-deep px-5 py-4 text-white">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link href="/concepts/2" className="font-serif text-2xl font-black focus:outline-none focus-visible:ring-2 focus-visible:ring-fld-sun">Somewhere Easy <span className="ml-1 rounded-full bg-fld-sun px-2 py-0.5 align-middle font-sans text-[11px] font-black tracking-widest text-fld-green-deep uppercase">Field Guide</span></Link>
          <p className="hidden font-mono text-xs text-white/70 md:block">Notes from people who went, for people going.</p>
        </div>
        <nav aria-label="Field Guide" className="mt-3 flex flex-wrap gap-2">
          {NAV.map(([l, h]) => <Link key={h} href={h} className="rounded-full bg-white/10 px-3.5 py-1.5 text-sm font-bold hover:bg-white/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-fld-sun">{l}</Link>)}
          <Link href="/concepts" className="px-2 py-1.5 text-sm text-white/70 underline">All directions</Link>
        </nav>
      </header>
      {children}
      <footer className="mt-10 border-t-2 border-dashed border-fld-green/40 pt-4 pb-2 text-xs text-fld-ink/70">
        <p className="font-serif text-base text-fld-green-deep">Somewhere Easy — get somewhere, easily. We take the hassle out of planning and booking.</p>
        <p className="mt-1">Direction 02 · The Field Guide. References: Wildsam (story-led field-guide feel), Atlas Obscura (curiosity and hidden gems), Rick Steves (At a Glance structure), Hipcamp and Headspace (warmth and friendly illustration accents).</p>
      </footer>
    </div>
  );
}
