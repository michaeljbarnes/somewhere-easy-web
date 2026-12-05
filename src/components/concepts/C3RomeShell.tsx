import Link from "next/link";
const TABS = [["Your Rome plan", "/concepts/3/rome"], ["When to go", "/concepts/3/rome/when-to-go"], ["Things to do", "/concepts/3/rome/things-to-do"], ["Costs", "/concepts/3/rome/costs"]] as const;
export function C3TabNav({ active }: { active: string }) {
  return <nav aria-label="Rome guide tabs" className="flex w-full max-w-full gap-1 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
    {TABS.map(([label, href]) => <Link key={href} href={href} aria-current={active === label ? "page" : undefined} className={`shrink-0 rounded-full px-4 py-2 text-sm font-bold whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-eaccent ${active === label ? "bg-eaccent text-white" : "bg-white shadow-sm"}`}>{label}</Link>)}
    <Link href="/guides/europe/italy/rome" className="shrink-0 rounded-full px-4 py-2 text-sm font-medium whitespace-nowrap underline underline-offset-4 opacity-70">More tabs ↗</Link>
  </nav>;
}
export function C3RomeHead({ title, active, children }: { title: string; active: string; children?: React.ReactNode }) {
  return <div className="space-y-5 pt-6">
    <nav aria-label="Breadcrumb" className="font-mono text-xs tracking-widest uppercase opacity-60"><Link href="/concepts/3" className="underline">Home</Link> / <Link href="/concepts/3/italy" className="underline">Italy</Link> / Rome</nav>
    <div><h1 className="text-5xl font-black tracking-tight">{title}</h1>{children}</div>
    <C3TabNav active={active} />
  </div>;
}
export function C3ChatCTA() {
  return <section className="rounded-[2rem] bg-eaccent p-6 text-white sm:p-8">
    <h2 className="text-3xl font-black">Happy with the number? Keep it.</h2>
    <p className="mt-2 max-w-prose text-white/90">Chat picks up how you travel, plans inside it, and a free account keeps those settings for the next city too.</p>
    <Link href="/concepts/3/chat" className="mt-5 inline-block rounded-full bg-white px-6 py-3 font-black text-eaccent focus:outline-none focus-visible:ring-2">Chat about Rome — my settings are set →</Link>
  </section>;
}
