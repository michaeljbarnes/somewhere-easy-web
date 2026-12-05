import type { Metadata } from "next";
import Link from "next/link";
import { Overpass, Overpass_Mono } from "next/font/google";
import { ConceptStrip } from "../_shared/ConceptStrip";
import { cChat, cCompare, cpath, cSignup } from "../_shared/paths";

const sans = Overpass({ subsets: ["latin"], variable: "--font-overpass", display: "swap" });
const monoFont = Overpass_Mono({ subsets: ["latin"], variable: "--font-overpass-mono", display: "swap" });

export const metadata: Metadata = {
  title: { default: "Somewhere Easy: calm, clear travel guides", template: "%s | Somewhere Easy" },
  robots: { index: false, follow: false },
};

export default function LineLayout({ children }: { children: React.ReactNode }) {
  return (
    <div data-concept="3" className={`${sans.variable} ${monoFont.variable} flex flex-col bg-t-bg font-t-sans text-t-ink`}>
      <ConceptStrip n={3} />
      <header className="border-b-4 border-t-ink">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          <Link href={cpath(3)} className="flex items-center gap-2.5 text-[1.05rem] leading-none font-extrabold tracking-[-0.01em] whitespace-nowrap">
            <span aria-hidden className="relative block h-4 w-8">
              <span className="absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2 bg-t-ink" />
              <span className="absolute top-1/2 left-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-t-ink bg-t-bg" />
            </span>
            Somewhere Easy
          </Link>
          <nav aria-label="Main" className="flex items-center gap-4 text-sm font-bold">
            <Link href={`${cpath(3)}#lines`} className="hidden hover:underline min-[360px]:inline">
              Lines
            </Link>
            <Link href={cCompare(3, "rome", "london")} className="hidden hover:underline sm:inline">
              Compare
            </Link>
            <Link href={cSignup(3)} className="hidden hover:underline sm:inline">
              Sign up
            </Link>
            <Link href={cChat(3, "europe")} className="inline-flex min-h-9 items-center bg-t-ink px-3 text-white hover:bg-t-muted">
              Planner
            </Link>
          </nav>
        </div>
      </header>
      <main id="main" className="mx-auto w-full max-w-6xl flex-1 px-4 sm:px-6">
        {children}
      </main>
      <footer className="mt-20 border-t-4 border-t-ink">
        <div className="mx-auto max-w-6xl space-y-2 px-4 pt-6 pb-28 text-sm text-t-muted sm:px-6 lg:pb-10">
          <p>Somewhere Easy guides are written to help you plan calmly. Check official sources for entry rules before you fly.</p>
          <p>Some trips are sold by Riva, our sister travel agency. When a Riva advisor is quoted, we say so.</p>
          <p>All guide content, times, prices and reviews here are samples and have not been fact checked.</p>
        </div>
      </footer>
    </div>
  );
}
