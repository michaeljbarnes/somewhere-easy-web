import type { Metadata } from "next";
import Link from "next/link";
import { Jost } from "next/font/google";
import { ConceptStrip } from "../_shared/ConceptStrip";
import { cChat, cCompare, cpath, cSignup } from "../_shared/paths";
import { caps, wrap } from "./_ui/kit";
import { Menu } from "./_ui/Menu";

const jost = Jost({ subsets: ["latin"], variable: "--font-jost", display: "swap" });

export const metadata: Metadata = {
  title: { default: "Somewhere Easy: friendly destination guides", template: "%s | Somewhere Easy" },
  robots: { index: false, follow: false },
};

const NAV = [
  { label: "Italy", href: cpath(3, "/guides/europe/italy") },
  { label: "Rome", href: cpath(3, "/guides/europe/italy/rome") },
  { label: "London", href: cpath(3, "/guides/europe/united-kingdom/london") },
  { label: "Rome or London?", href: cCompare(3, "rome", "london") },
  { label: "Chat with us", href: cChat(3, "rome") },
];

export default function PostcardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div data-concept="3" className={`${jost.variable} flex flex-col bg-p-night font-p-sans text-p-bone`}>
      <ConceptStrip n={3} />
      <header className="relative">
        <div className={`${wrap} flex items-center justify-between gap-x-6 py-1.5`}>
          <Link href={cpath(3)} className="py-2.5 text-[0.9375rem] leading-none font-medium tracking-[0.3em] uppercase sm:text-[1.0625rem]">
            Somewhere Easy
          </Link>
          <nav aria-label="Main" className="hidden lg:block">
            <ul className={`${caps} -mx-2.5 flex flex-wrap text-p-mist`}>
              {NAV.map((n) => (
                <li key={n.href}>
                  <Link href={n.href} className="inline-block px-2.5 py-3 hover:text-p-bone">
                    {n.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link href={cSignup(3)} className="inline-block px-2.5 py-3 text-p-brass hover:text-p-bone">
                  Sign up free
                </Link>
              </li>
            </ul>
          </nav>
          <Menu items={[...NAV, { label: "Sign up free", href: cSignup(3) }]} className="lg:hidden" />
        </div>
      </header>
      <main id="main" className="flex-1">
        {children}
      </main>
      <footer className="mt-24 border-t border-p-seam bg-p-coal">
        <div className={`${wrap} grid gap-x-12 gap-y-6 pt-10 pb-14 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]`}>
          <div>
            <p className="text-[1.0625rem] leading-none font-medium tracking-[0.3em] uppercase">Somewhere Easy</p>
            <p className={`${caps} mt-3 text-p-mist`}>Get somewhere, easily</p>
          </div>
          <div className="max-w-[42rem] space-y-2.5 text-[0.9375rem] leading-relaxed text-p-mist">
            <p>We write these guides to help you get somewhere, easily. Check official sources for entry rules before you fly.</p>
            <p>Some trips are sold by Riva, our sister travel agency. When a Riva advisor is quoted, we say so.</p>
            <p>All guide content, prices and reviews here are samples and have not been fact checked.</p>
            <p>
              Photographs are credited where they appear, and{" "}
              <Link href="/concepts/credits" className="text-p-bone underline underline-offset-4">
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
