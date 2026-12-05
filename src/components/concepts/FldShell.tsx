import Link from "next/link";
import { ChatInvite } from "./ChatInvite";

const TABS = [["Overview", "/concepts/2/rome"], ["When to go", "/concepts/2/rome/when-to-go"], ["Things to do", "/concepts/2/rome/things-to-do"], ["Where to stay", "/concepts/2/rome/where-to-stay"]] as const;

export function FldTabs({ active }: { active: string }) {
  return (
    <nav aria-label="Rome field guide sections">
      <ul className="flex flex-wrap gap-2">
        {TABS.map(([l, h]) => (
          <li key={h}><Link href={h} aria-current={active === l ? "page" : undefined} className={`inline-block rounded-full px-4 py-2 text-sm font-bold focus:outline-none focus-visible:ring-2 focus-visible:ring-fld-green ${active === l ? "bg-fld-green text-white" : "bg-white text-fld-green-deep ring-1 ring-fld-green/40 hover:bg-fld-sky"}`}>{l}</Link></li>
        ))}
      </ul>
    </nav>
  );
}

export function Stamp({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <span className={`inline-block -rotate-2 rounded-md border-2 border-dashed border-fld-green/60 bg-white/70 px-2.5 py-1 font-mono text-[11px] font-bold tracking-widest uppercase text-fld-green-deep ${className}`}>{children}</span>;
}

export function FldHead({ active, title, intro }: { active: string; title: string; intro: string }) {
  return (
    <header className="pt-6">
      <p className="font-mono text-xs font-bold tracking-widest uppercase text-fld-green"><Link href="/concepts/2/italy" className="underline">Italy</Link> · Field notes · Rome</p>
      <h1 className="mt-3 max-w-3xl font-serif text-5xl leading-[1.05] font-black text-fld-green-deep sm:text-6xl">{title}</h1>
      <p className="mt-4 max-w-2xl text-lg leading-relaxed text-fld-ink/85">{intro}</p>
      <div className="mt-6"><FldTabs active={active} /></div>
    </header>
  );
}

export function GlanceCard() {
  const items: [string, string][] = [["Best time", "Oct, then Apr–May"], ["Give it", "3–4 days"], ["Base camp", "Monti"], ["Book ahead", "Colosseum · Vatican"], ["Don’t skip", "Trastevere at dusk"], ["Good to know", "Cash for small cafés"]];
  return (
    <aside aria-label="Rome at a glance" className="rounded-3xl bg-fld-green-deep p-5 text-white">
      <h2 className="font-serif text-xl font-bold">At a glance</h2>
      <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-3">
        {items.map(([k, v]) => <div key={k}><dt className="font-mono text-[10px] tracking-widest uppercase text-fld-sun">{k}</dt><dd className="mt-0.5 text-sm leading-snug font-semibold">{v}</dd></div>)}
      </dl>
      <p className="mt-4 border-t border-white/20 pt-3 text-xs leading-relaxed text-white/75">Tucked inside every guide, like the card in the front of a good field notebook.</p>
    </aside>
  );
}

export function FldChat() { return <div className="mt-8"><ChatInvite concept={2} base="/concepts/2" /></div>; }

export function RouteDoodle() {
  return (
    <svg viewBox="0 0 640 120" role="img" aria-label="Hand-drawn style route: Rome to Florence to Venice by train" className="w-full">
      <path d="M20 88 C 160 30, 300 110, 430 55 S 590 40, 620 45" fill="none" stroke="#2f5233" strokeWidth="3" strokeDasharray="8 7" strokeLinecap="round" />
      {[[20, 88, "Rome"], [300, 82, "Florence"], [600, 45, "Venice"]].map(([x, y, l]) => (
        <g key={l as string}><circle cx={x as number} cy={y as number} r="10" fill="#e9b44c" stroke="#1f3a24" strokeWidth="3" /><text x={x as number} y={(y as number) - 18} textAnchor="middle" fontSize="15" fontWeight="700" fill="#1f3a24">{l}</text></g>
      ))}
    </svg>
  );
}
