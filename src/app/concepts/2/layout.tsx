import type { Metadata } from "next";
import Link from "next/link";
import { Bricolage_Grotesque, Courier_Prime, Shantell_Sans } from "next/font/google";
import { ConceptStrip } from "../_shared/ConceptStrip";
import { cChat, cCompare, cpath, cSignup } from "../_shared/paths";
import { type, wordmark } from "./_ui/kit";
import { InkFilter } from "./_ui/Map";

const display = Bricolage_Grotesque({ subsets: ["latin"], axes: ["opsz", "wdth"], variable: "--font-bricolage", display: "swap" });
const typed = Courier_Prime({ subsets: ["latin"], weight: ["400", "700"], variable: "--font-courier-prime", display: "swap" });
const felt = Shantell_Sans({ subsets: ["latin"], variable: "--font-shantell", display: "swap" });

export const metadata: Metadata = {
  title: { default: "Somewhere Easy: friendly destination guides", template: "%s | Somewhere Easy" },
  robots: { index: false, follow: false },
};

const NAV = [
  { label: "Italy", href: cpath(2, "/guides/europe/italy") },
  { label: "Rome", href: cpath(2, "/guides/europe/italy/rome") },
  { label: "London", href: cpath(2, "/guides/europe/united-kingdom/london") },
  { label: "Rome or London?", href: cCompare(2, "rome", "london") },
  { label: "Chat with us", href: cChat(2, "rome") },
];

export default function FieldGuideLayout({ children }: { children: React.ReactNode }) {
  return (
    <div data-concept="2" className={`${display.variable} ${typed.variable} ${felt.variable} flex flex-col bg-f-sea font-f-display text-f-ink`}>
      <ConceptStrip n={2} />
      <InkFilter />
      <header className="border-b-[1.5px] border-f-ink">
        <div className="mx-auto flex w-full max-w-[72rem] flex-wrap items-end justify-between gap-x-8 gap-y-1 px-5 pt-4 pb-2 sm:px-8">
          <Link href={cpath(2)} className={`${wordmark} text-[clamp(1.9rem,8vw,2.6rem)]`}>
            Somewhere Easy
          </Link>
          <p className={`${type} pb-0.5 text-f-soft`}>Field guides · Get somewhere, easily</p>
        </div>
        <nav aria-label="Main" className="mx-auto w-full max-w-[72rem] px-5 sm:px-8">
          <ul className={`${type} -mx-2 flex flex-wrap`}>
            {NAV.map((n) => (
              <li key={n.href}>
                <Link href={n.href} className="inline-block px-2 py-3 font-bold hover:bg-f-sun">
                  {n.label}
                </Link>
              </li>
            ))}
            <li className="sm:ml-auto">
              <Link href={cSignup(2)} className="inline-block px-2 py-3 hover:bg-f-sun">
                Sign up free
              </Link>
            </li>
          </ul>
        </nav>
      </header>
      <main id="main" className="mx-auto w-full max-w-[72rem] flex-1 px-5 sm:px-8">
        {children}
      </main>
      <footer className="mt-24 border-t-[1.5px] border-f-ink bg-f-land">
        <div className="mx-auto grid w-full max-w-[72rem] gap-x-10 gap-y-5 px-5 pt-7 pb-12 sm:px-8 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
          <p className={`${wordmark} text-[2rem]`}>Somewhere Easy</p>
          <div className="max-w-[42rem] space-y-2 font-f-type text-[13px] leading-relaxed text-f-soft">
            <p>We write these guides to help you get somewhere, easily. Check official sources for entry rules before you fly.</p>
            <p>Some trips are sold by Riva, our sister travel agency. When a Riva advisor is quoted, we say so.</p>
            <p>All guide content, prices and reviews here are samples and have not been fact checked.</p>
            <p>
              Sketch maps are drawn from Natural Earth and © OpenStreetMap contributors. Photographs are credited where they appear, and{" "}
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
