import type { Metadata } from "next";
import { Fraunces, Newsreader, Outfit } from "next/font/google";
import { AlmanacShell } from "@/concepts/almanac/shell";

const display = Fraunces({ subsets: ["latin"], variable: "--font-alma-display", display: "swap" });
const text = Newsreader({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-alma-text",
  display: "swap",
});
const sans = Outfit({ subsets: ["latin"], variable: "--font-alma-sans", display: "swap" });

export const metadata: Metadata = {
  title: { default: "The Almanac", template: "%s · The Almanac" },
  description: "A calm travel almanac you can ask questions of.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`${display.variable} ${text.variable} ${sans.variable}`}>
      <AlmanacShell>{children}</AlmanacShell>
    </div>
  );
}
