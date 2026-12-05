import Link from "next/link";
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="-mx-4 overflow-x-clip bg-pst-paper px-4 text-pst-ink sm:px-7 lg:-mx-10 lg:px-10">
      <header className="flex items-center justify-between py-4">
        <Link href="/concepts/3" className="text-sm font-black tracking-[0.32em] uppercase focus:outline-none focus-visible:ring-2">Somewhere Easy</Link>
        <nav aria-label="Postcard" className="flex gap-5 text-[11px] font-bold tracking-[0.22em] uppercase text-pst-muted">
          <Link href="/concepts/3/italy" className="hover:text-pst-ink">Italy</Link>
          <Link href="/concepts/3/rome" className="hover:text-pst-ink">Rome</Link>
          <Link href="/concepts/3/compare" className="hidden hover:text-pst-ink sm:inline">Rome · London</Link>
          <Link href="/concepts" className="underline">All directions</Link>
        </nav>
      </header>
      {children}
      <footer className="mt-14 border-t border-pst-ink/10 py-6 text-xs text-pst-muted">
        <p className="text-[11px] font-bold tracking-[0.28em] uppercase text-pst-ink">Somewhere Easy</p>
        <p className="mt-2 max-w-xl leading-relaxed">Get somewhere, easily. We take the hassle out of planning and booking — quietly, in the background, whenever you want us.</p>
        <p className="mt-2">Direction 03 · The Postcard. References: Black Tomato and Mr & Mrs Smith (cinematic photo bands, quiet service thread), Lonely Planet (photo rail into travel information), Kinfolk (warm, calm captions), Indagare (guides first, planning second).</p>
      </footer>
    </div>
  );
}
