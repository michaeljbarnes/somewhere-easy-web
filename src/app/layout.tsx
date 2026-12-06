import type { Metadata } from "next";
import { Bricolage_Grotesque, Courier_Prime, Shantell_Sans } from "next/font/google";
import "./globals.css";
import { Footer, Header, SampleBanner } from "@/components/Chrome";
import { InkFilter } from "@/components/SketchMap";
import { SITE_NAME, SITE_URL } from "@/lib/site";

const display = Bricolage_Grotesque({ subsets: ["latin"], axes: ["opsz", "wdth"], variable: "--font-bricolage", display: "swap" });
const typed = Courier_Prime({ subsets: ["latin"], weight: ["400", "700"], variable: "--font-courier-prime", display: "swap" });
const felt = Shantell_Sans({ subsets: ["latin"], variable: "--font-shantell", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${SITE_NAME}: calm, clear travel guides`, template: `%s | ${SITE_NAME}` },
  description: "Travel guides that help you decide where to go, when, and how to make it easy.",
  openGraph: { siteName: SITE_NAME, type: "website" },
  // Preview build: keep search engines out until content is fact checked.
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${typed.variable} ${felt.variable}`}>
      <body className="flex min-h-dvh flex-col bg-sea font-display text-ink">
        <a href="#main" className="skip-link">
          Skip to the guide
        </a>
        <InkFilter />
        <SampleBanner />
        <Header />
        <main id="main" className="mx-auto w-full max-w-[68rem] flex-1 px-4 pb-4 sm:px-8">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
