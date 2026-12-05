import Link from "next/link";
import { ChatInvite } from "./ChatInvite";
import { PHOTOS, type Photo } from "./shared";

const TABS = [["Overview", "/concepts/3/rome"], ["When to go", "/concepts/3/rome/when-to-go"], ["Things to do", "/concepts/3/rome/things-to-do"], ["Where to stay", "/concepts/3/rome/where-to-stay"]] as const;

export function PstTabs({ active }: { active: string }) {
  return (
    <nav aria-label="Rome guide sections" className="border-b border-pst-ink/15">
      <ul className="no-scrollbar flex gap-7 overflow-x-auto py-3">
        {TABS.map(([l, h]) => <li key={h} className="shrink-0"><Link href={h} aria-current={active === l ? "page" : undefined} className={`text-[11px] font-bold tracking-[0.28em] uppercase focus:outline-none focus-visible:ring-2 ${active === l ? "text-pst-ink underline underline-offset-8" : "text-pst-muted hover:text-pst-ink"}`}>{l}</Link></li>)}
      </ul>
    </nav>
  );
}

export function PhotoBand({ photo, eyebrow, title, sub }: { photo: Photo; eyebrow: string; title: string; sub?: string }) {
  return (
    <figure className="relative -mx-4 sm:-mx-7 lg:-mx-10">
      <img src={photo.src} alt={photo.alt} className="aspect-[4/5] w-full object-cover sm:aspect-[16/8]" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" aria-hidden />
      <figcaption className="absolute right-4 bottom-5 left-4 text-white sm:right-7 sm:left-7 lg:right-10 lg:left-10">
        <p className="text-[11px] font-bold tracking-[0.3em] uppercase text-white/85">{eyebrow}</p>
        <p className="mt-2 max-w-2xl font-serif text-4xl leading-[1.05] font-bold sm:text-6xl">{title}</p>
        {sub && <p className="mt-2 max-w-xl leading-relaxed text-white/85">{sub}</p>}
      </figcaption>
      <span className="absolute top-3 right-4 text-[10px] tracking-wide text-white/70 sm:right-7 lg:right-10">Photo: {photo.credit} · sample</span>
    </figure>
  );
}

export function PstHead({ active, eyebrow, title, sub, photo = PHOTOS.romeHero }: { active: string; eyebrow: string; title: string; sub: string; photo?: Photo }) {
  return (
    <header>
      <PhotoBand photo={photo} eyebrow={eyebrow} title={title} sub={sub} />
      <h1 className="sr-only">{title} — Rome guide</h1>
      <div className="mt-2"><PstTabs active={active} /></div>
    </header>
  );
}

export function QuietChat({ dark = false }: { dark?: boolean }) {
  return <div className={`mt-12 ${dark ? "rounded-none bg-pst-night px-4 py-2 text-white sm:px-6" : ""}`}><ChatInvite concept={3} base="/concepts/3" dark={dark} /></div>;
}
