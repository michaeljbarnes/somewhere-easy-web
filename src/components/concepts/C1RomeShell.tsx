import Link from "next/link";
import { rome, romeRating, midBudget, bestMonthIdx, MONTH_NAMES } from "./shared";

const TABS = [["Overview", "/concepts/1/rome"], ["When to go", "/concepts/1/rome/when-to-go"], ["Things to do", "/concepts/1/rome/things-to-do"], ["Costs", "/concepts/1/rome/costs"]] as const;

export function C1TabNav({ active }: { active: string }) {
  return (
    <nav aria-label="Rome guide tabs" className="flex w-full max-w-full gap-1 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      {TABS.map(([label, href]) => (
        <Link key={href} href={href} aria-current={active === label ? "page" : undefined} className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-vaccent ${active === label ? "bg-vink text-white" : "bg-white ring-1 ring-vink/15 hover:ring-vaccent"}`}>{label}</Link>
      ))}
      <Link href="/guides/europe/italy/rome" className="shrink-0 rounded-full px-4 py-2 text-sm font-medium whitespace-nowrap underline underline-offset-4 opacity-70">More tabs ↗</Link>
    </nav>
  );
}

export function C1RomeHead({ title, children }: { title: string; children?: React.ReactNode }) {
  const mid = midBudget(rome); const bi = bestMonthIdx(rome);
  return (
    <div className="space-y-5 pt-7">
      <nav aria-label="Breadcrumb" className="font-mono text-xs tracking-widest uppercase opacity-60"><Link href="/concepts/1" className="underline">Home</Link> / <Link href="/concepts/1/italy" className="underline">Italy</Link> / Rome</nav>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-2xl">
          <h1 className="font-serif text-5xl font-bold">{title}</h1>
          {children}
        </div>
        <dl className="flex flex-wrap gap-x-5 gap-y-3 rounded-2xl bg-white px-5 py-4 ring-1 ring-vink/10">
          <div><dt className="text-[11px] tracking-widest uppercase opacity-60">Travelers rate</dt><dd className="font-serif text-2xl font-bold">{romeRating.overall?.toFixed(1)}/5</dd></div>
          <div><dt className="text-[11px] tracking-widest uppercase opacity-60">Days</dt><dd className="font-serif text-2xl font-bold">{rome.daysNeeded}</dd></div>
          <div><dt className="text-[11px] tracking-widest uppercase opacity-60">Best</dt><dd className="font-serif text-2xl font-bold">{MONTH_NAMES[bi]}</dd></div>
          <div><dt className="text-[11px] tracking-widest uppercase opacity-60">Mid/day</dt><dd className="font-serif text-2xl font-bold">€{mid?.total}</dd></div>
        </dl>
      </div>
      <C1TabNav active={title === "Rome" ? "Overview" : title} />
    </div>
  );
}

export function C1ChatCTA() {
  return (
    <section className="rounded-[1.75rem] bg-vpine p-6 text-white sm:p-8">
      <h2 className="font-serif text-3xl font-bold">Judge it for your trip, not the average trip.</h2>
      <p className="mt-2 max-w-prose text-white/85">Kids, knees, budget, month — tell the planner. First conversation free, then a free account keeps it.</p>
      <Link href="/concepts/1/chat" className="mt-5 inline-block rounded-full bg-white px-6 py-3 font-bold text-vpine focus:outline-none focus-visible:ring-2">Chat about Rome →</Link>
    </section>
  );
}
