import type { Metadata } from "next";
import Link from "next/link";
import { PHOTOS } from "@/components/concepts/shared";

export const metadata: Metadata = { title: "Three guide directions", description: "Three editorial redesigns of the Somewhere Easy destination guides, on the Rome and London sample content.", robots: { index: false } };

const DIRS = [
  { n: "01", name: "The Sunday Supplement", thesis: "A guide should read like the best magazine you keep — beautiful first, useful all the way down.", href: "/concepts/1", img: PHOTOS.romeHero, refs: "Condé Nast Traveler · AFAR · SUITCASE · Cereal" },
  { n: "02", name: "The Field Guide", thesis: "A guide should feel like a friend’s annotated notebook — warm, curious, full of small discoveries.", href: "/concepts/2", img: PHOTOS.romeWalk, refs: "Wildsam · Atlas Obscura · Rick Steves · Hipcamp" },
  { n: "03", name: "The Postcard", thesis: "Let the place do the talking — photography first, and only the words that help you go.", href: "/concepts/3", img: PHOTOS.romeDome, refs: "Black Tomato · Mr & Mrs Smith · Lonely Planet · Kinfolk" },
];

export default function ConceptsIndex() {
  return (
    <div className="space-y-10 py-4">
      <header className="max-w-3xl space-y-3">
        <p className="text-xs font-bold tracking-[0.25em] uppercase text-muted">Design competition v2 · The guide site, three ways</p>
        <h1 className="text-4xl leading-tight md:text-5xl">Same Rome. Three lovely ways to read about it.</h1>
        <p className="text-lg text-muted">Each direction is a working guide site on the same sample content: a home page, the Italy hub, the Rome guide and its tabs, a friendly Rome vs London, and a small “want us to plan this for you?” invitation that opens the chat. No apps, no dashboards — just pages you’ll enjoy reading.</p>
      </header>
      <div className="grid gap-6 md:grid-cols-3">
        {DIRS.map((d) => (
          <Link key={d.n} href={d.href} className="group block focus:outline-none focus-visible:ring-2 focus-visible:ring-sea">
            <img src={d.img.src} alt={d.img.alt} className="aspect-[4/3] w-full object-cover" loading="lazy" />
            <p className="mt-4 text-xs font-bold tracking-[0.25em] uppercase text-muted">Direction {d.n} · {d.refs}</p>
            <h2 className="mt-1 text-3xl leading-tight">{d.name}</h2>
            <p className="mt-2 leading-relaxed text-muted">{d.thesis}</p>
            <span className="mt-3 inline-block font-semibold text-sea underline underline-offset-4 group-hover:no-underline">Read this direction →</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
