import type { Metadata } from "next";
import Link from "next/link";
import { Bricolage_Grotesque, Figtree } from "next/font/google";
import { destinations, isFullGuide } from "@/app/concepts/_shared/content";
import { ConceptStrip } from "../_shared/ConceptStrip";
import { cCompare, cpath, cSignup } from "../_shared/paths";
import { AskProvider, type AskPlace } from "./_ui/AskDock";
import { LensProvider } from "./_ui/lens";

const display = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-bricolage", display: "swap" });
const sans = Figtree({ subsets: ["latin"], variable: "--font-figtree", display: "swap" });

export const metadata: Metadata = {
  title: { default: "Somewhere Easy: calm, clear travel guides", template: "%s | Somewhere Easy" },
  robots: { index: false, follow: false },
};

export default function LensLayout({ children }: { children: React.ReactNode }) {
  const places: Record<string, AskPlace> = Object.fromEntries(destinations.map((d) => [d.slug, { name: d.name, full: isFullGuide(d) }]));
  return (
    <div data-concept="2" className={`${display.variable} ${sans.variable} flex flex-col bg-l-bg font-l-sans text-l-ink`}>
      <ConceptStrip n={2} />
      <LensProvider>
        <AskProvider places={places}>
          <header>
            <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-2 px-4 min-[360px]:gap-3 sm:px-6">
              <Link href={cpath(2)} className="font-l-display text-[1.05rem] leading-none font-extrabold tracking-[-0.03em] whitespace-nowrap min-[360px]:text-[1.2rem]">
                somewhere easy
              </Link>
              <nav aria-label="Main" className="flex items-center text-sm font-semibold min-[360px]:gap-1">
                <Link href={`${cpath(2)}#places`} className="rounded-full px-2 py-1.5 hover:bg-l-card min-[360px]:px-3">
                  Places
                </Link>
                <Link href={cCompare(2, "rome", "london")} className="rounded-full px-2 py-1.5 hover:bg-l-card min-[360px]:px-3">
                  Compare
                </Link>
                <Link href={cSignup(2)} className="hidden rounded-full px-3 py-1.5 hover:bg-l-card sm:inline">
                  Sign up
                </Link>
              </nav>
            </div>
          </header>
          <main id="main" className="mx-auto w-full max-w-6xl flex-1 px-4 sm:px-6">
            {children}
          </main>
          <footer className="mt-20">
            <div className="mx-auto max-w-6xl space-y-2 px-4 pt-8 pb-28 text-sm text-l-muted sm:px-6">
              <p>Somewhere Easy guides are written to help you plan calmly. Check official sources for entry rules before you fly.</p>
              <p>Some trips are sold by Riva, our sister travel agency. When a Riva advisor is quoted, we say so.</p>
              <p>All guide content, scores, prices and reviews here are samples and have not been fact checked.</p>
            </div>
          </footer>
        </AskProvider>
      </LensProvider>
    </div>
  );
}
