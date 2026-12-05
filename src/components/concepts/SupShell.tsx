import Link from "next/link";
import { ChatInvite } from "./ChatInvite";
import { rome, PHOTOS } from "./shared";

const TABS = [["Overview", "/concepts/1/rome"], ["When to go", "/concepts/1/rome/when-to-go"], ["Things to do", "/concepts/1/rome/things-to-do"], ["Where to stay", "/concepts/1/rome/where-to-stay"], ["Food & drink", "/concepts/1/rome/food"]] as const;

export function SupTabNav({ active }: { active: string }) {
  return (
    <nav aria-label="Rome guide sections" className="border-y border-sup-ink/25">
      <ul className="no-scrollbar flex gap-6 overflow-x-auto py-3">
        {TABS.map(([l, h]) => (
          <li key={h} className="shrink-0">
            <Link href={h} aria-current={active === l ? "page" : undefined} className={`text-[13px] font-bold tracking-[0.14em] uppercase focus:outline-none focus-visible:ring-2 focus-visible:ring-sup-red ${active === l ? "text-sup-red underline underline-offset-8 decoration-2" : "hover:text-sup-red"}`}>{l}</Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function SupRomeHead({ active, kicker, title, standfirst }: { active: string; kicker: string; title: string; standfirst: string }) {
  return (
    <header className="pt-8">
      <p className="text-xs font-bold tracking-[0.25em] uppercase text-sup-red"><Link href="/concepts/1/italy" className="hover:underline">Italy</Link> · {kicker}</p>
      <h1 className="mt-3 max-w-4xl font-serif text-5xl leading-[1.02] font-black sm:text-6xl">{title}</h1>
      <p className="mt-4 max-w-2xl font-serif text-xl leading-relaxed text-sup-muted italic">{standfirst}</p>
      <div className="mt-6"><SupTabNav active={active} /></div>
    </header>
  );
}

export function SupGlance() {
  return (
    <dl className="grid grid-cols-2 gap-px border border-sup-ink/20 bg-sup-ink/20 sm:grid-cols-4" aria-label="Rome at a glance">
      {[["Best months", "Apr–May & Oct"], ["Give it", rome.daysNeeded + " days"], ["Mid-range day", "About €220"], ["Don’t miss", "Colosseum at opening"]].map(([k, v]) => (
        <div key={k} className="bg-sup-paper px-4 py-3"><dt className="text-[11px] font-bold tracking-[0.18em] uppercase text-sup-muted">{k}</dt><dd className="mt-1 font-serif text-lg font-bold">{v}</dd></div>
      ))}
    </dl>
  );
}

export function SupHero() {
  return (
    <figure className="mt-6">
      <img src={PHOTOS.romeHero.src} alt={PHOTOS.romeHero.alt} className="aspect-[16/8] w-full object-cover" />
      <figcaption className="mt-2 flex justify-between gap-4 text-xs text-sup-muted"><span>The Colosseum, late afternoon — go at opening and have it almost to yourself.</span><span>Photo: Unsplash · sample</span></figcaption>
    </figure>
  );
}

export function SupChat() { return <div className="mt-10"><ChatInvite concept={1} base="/concepts/1" /></div>; }
