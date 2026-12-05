import Link from "next/link";
const TABS = [["Your 3 days", "/concepts/2/rome"], ["When to go", "/concepts/2/rome/when-to-go"], ["Things to do", "/concepts/2/rome/things-to-do"], ["Costs", "/concepts/2/rome/costs"]] as const;
export function C2TabNav({ active }: { active: string }) {
  return <nav aria-label="Rome guide tabs" className="flex w-full max-w-full gap-1 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
    {TABS.map(([label, href]) => <Link key={href} href={href} aria-current={active === label ? "page" : undefined} className={`shrink-0 rounded-full px-4 py-2 font-mono text-xs font-semibold tracking-wide whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-daccent ${active === label ? "bg-dnight text-white" : "bg-white ring-1 ring-dink/15"}`}>{label}</Link>)}
    <Link href="/guides/europe/italy/rome" className="shrink-0 rounded-full px-4 py-2 font-mono text-xs whitespace-nowrap underline underline-offset-4 opacity-70">More tabs ↗</Link>
  </nav>;
}
export function C2RomeHead({ title, active, children }: { title: string; active: string; children?: React.ReactNode }) {
  return <div className="space-y-5 pt-7">
    <nav aria-label="Breadcrumb" className="font-mono text-xs tracking-widest uppercase opacity-60"><Link href="/concepts/2" className="underline">Home</Link> / <Link href="/concepts/2/italy" className="underline">Italy route</Link> / Rome</nav>
    <div><h1 className="font-serif text-5xl font-bold">{title}</h1>{children}</div>
    <C2TabNav active={active} />
  </div>;
}
export function C2ChatCTA() {
  return <section className="rounded-[1.75rem] bg-dnight p-6 text-white sm:p-8">
    <h2 className="font-serif text-3xl font-bold">These days are a starting draft. Talk them into yours.</h2>
    <p className="mt-2 max-w-prose text-white/85">“Later starts.” “A stroller.” “One museum, maximum.” The planner re-times the days around you. First conversation free.</p>
    <Link href="/concepts/2/chat" className="mt-5 inline-block rounded-full bg-white px-6 py-3 font-bold text-dnight focus:outline-none focus-visible:ring-2">Re-time my Rome days →</Link>
  </section>;
}
