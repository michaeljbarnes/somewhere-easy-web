import type { Metadata } from "next";
import Link from "next/link";
import { Geist, Newsreader } from "next/font/google";
import { ConceptStrip } from "../_shared/ConceptStrip";
import { cCompare, cpath, cSignup } from "../_shared/paths";
import { BriefButton, BriefProvider } from "./_ui/brief";

const display = Newsreader({ subsets: ["latin"], style: ["normal", "italic"], axes: ["opsz"], variable: "--font-newsreader", display: "swap" });
const sans = Geist({ subsets: ["latin"], variable: "--font-geist", display: "swap" });

export const metadata: Metadata = {
  title: { default: "Somewhere Easy: calm, clear travel guides", template: "%s | Somewhere Easy" },
  robots: { index: false, follow: false },
};

export default function BriefLayout({ children }: { children: React.ReactNode }) {
  return (
    <div data-concept="1" className={`${display.variable} ${sans.variable} flex flex-col bg-b-paper font-b-sans text-b-ink`}>
      <ConceptStrip n={1} />
      <BriefProvider>
        <header className="border-b border-b-line">
          <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-5">
            <Link href={cpath(1)} className="font-b-display text-[1.4rem] leading-none tracking-[-0.01em] whitespace-nowrap italic">
              Somewhere Easy
            </Link>
            <nav aria-label="Main" className="flex items-center gap-5 text-sm">
              <Link href={`${cpath(1)}#guides`} className="hidden hover:underline sm:inline">
                Guides
              </Link>
              <Link href={cCompare(1, "rome", "london")} className="hidden hover:underline sm:inline">
                Compare
              </Link>
              <Link href={cSignup(1)} className="hidden hover:underline sm:inline">
                Sign up
              </Link>
              <BriefButton startHref={`${cpath(1)}#guides`} chatBase={cpath(1, "/chat")} />
            </nav>
          </div>
        </header>
        <main id="main" className="mx-auto w-full max-w-6xl flex-1 px-5">
          {children}
        </main>
        <footer className="mt-24 border-t border-b-line">
          <div className="mx-auto max-w-6xl space-y-2 px-5 pt-8 pb-28 text-sm text-b-muted lg:pb-10">
            <p>Somewhere Easy guides are written to help you plan calmly. Check official sources for entry rules before you fly.</p>
            <p>Some trips are sold by Riva, our sister travel agency. When a Riva advisor is quoted, we say so.</p>
            <p>All guide content, prices and reviews here are samples and have not been fact checked.</p>
          </div>
        </footer>
      </BriefProvider>
    </div>
  );
}
