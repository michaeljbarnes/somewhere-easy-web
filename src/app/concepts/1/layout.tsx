import type { Metadata } from "next";
import Link from "next/link";
import { Hanken_Grotesk, Playfair, Source_Serif_4 } from "next/font/google";
import { ConceptStrip } from "../_shared/ConceptStrip";
import { cChat, cCompare, cpath, cSignup } from "../_shared/paths";
import { label } from "./_ui/kit";

const display = Playfair({ subsets: ["latin"], style: ["normal", "italic"], axes: ["opsz"], variable: "--font-playfair", display: "swap" });
const text = Source_Serif_4({ subsets: ["latin"], style: ["normal", "italic"], axes: ["opsz"], variable: "--font-source-serif", display: "swap" });
const small = Hanken_Grotesk({ subsets: ["latin"], variable: "--font-hanken", display: "swap" });

export const metadata: Metadata = {
  title: { default: "Somewhere Easy: friendly destination guides", template: "%s | Somewhere Easy" },
  robots: { index: false, follow: false },
};

const NAV = [
  { label: "Italy", href: cpath(1, "/guides/europe/italy") },
  { label: "Rome", href: cpath(1, "/guides/europe/italy/rome") },
  { label: "London", href: cpath(1, "/guides/europe/united-kingdom/london") },
  { label: "Rome or London?", href: cCompare(1, "rome", "london") },
  { label: "Chat with us", href: cChat(1, "rome") },
];

export default function SupplementLayout({ children }: { children: React.ReactNode }) {
  return (
    <div data-concept="1" className={`${display.variable} ${text.variable} ${small.variable} flex flex-col bg-s-paper font-s-text text-s-ink`}>
      <ConceptStrip n={1} />
      <header className="mx-auto w-full max-w-[76rem] px-5 sm:px-8">
        <div className={`${label} flex items-center justify-between gap-4 border-b border-s-rule py-2.5 text-s-soft`}>
          <p>Destination guides</p>
          <Link href={cSignup(1)} className="py-1 hover:text-s-ink hover:underline">
            Sign up free
          </Link>
        </div>
        <div className="py-5 text-center sm:py-7">
          <Link href={cpath(1)} className="inline-block font-s-display text-[clamp(2.1rem,9vw,4rem)] leading-none font-medium tracking-[-0.02em]">
            Somewhere Easy
          </Link>
          <p className={`${label} mt-2 text-s-soft`}>Get somewhere, easily</p>
        </div>
        <nav aria-label="Main" className="border-y border-s-ink">
          <ul className={`${label} flex flex-wrap justify-center gap-x-6`}>
            {NAV.map((n) => (
              <li key={n.href}>
                <Link href={n.href} className="inline-block py-3 hover:text-(--accent)">
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </header>
      <main id="main" className="mx-auto w-full max-w-[76rem] flex-1 px-5 sm:px-8">
        {children}
      </main>
      <footer className="mx-auto mt-24 w-full max-w-[76rem] px-5 sm:px-8">
        <div className="grid gap-x-10 gap-y-6 border-t-2 border-s-ink pt-6 pb-12 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
          <p className="font-s-display text-2xl leading-none font-medium">Somewhere Easy</p>
          <div className="max-w-[40rem] space-y-2 font-s-label text-[13px] leading-relaxed text-s-soft">
            <p>We write these guides to help you get somewhere, easily. Check official sources for entry rules before you fly.</p>
            <p>Some trips are sold by Riva, our sister travel agency. When a Riva advisor is quoted, we say so.</p>
            <p>
              All guide content, prices and reviews here are samples and have not been fact checked. Photographs are credited where they
              appear, and{" "}
              <Link href="/concepts/credits" className="underline underline-offset-2">
                listed in full here
              </Link>
              .
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
