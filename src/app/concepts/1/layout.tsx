import type { Metadata } from "next";
import { Fraunces, Newsreader } from "next/font/google";
import { SundayShell } from "@/concepts/sunday/shell";

const display = Fraunces({ subsets: ["latin"], variable: "--font-sunday-display", display: "swap" });
const text = Newsreader({ subsets: ["latin"], style: ["normal", "italic"], variable: "--font-sunday-text", display: "swap" });

export const metadata: Metadata = {
  title: { default: "The Sunday Supplement", template: "%s · Sunday Supplement" },
  description: "Editorial destination guides, with the bookings handled when you want them.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`${display.variable} ${text.variable}`}>
      <SundayShell>{children}</SundayShell>
    </div>
  );
}
