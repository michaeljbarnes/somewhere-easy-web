import type { Metadata } from "next";
import { Instrument_Sans, Instrument_Serif } from "next/font/google";
import { DialProvider } from "@/concepts/dial/profile";
import { DialShell } from "@/concepts/dial/shell";

const sans = Instrument_Sans({ subsets: ["latin"], variable: "--font-dial-sans", display: "swap" });
const serif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-dial-serif",
  display: "swap",
});

export const metadata: Metadata = {
  title: { default: "The Ease Dial", template: "%s · The Ease Dial" },
  description: "Guides ordered by how easy the trip is for you.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`${sans.variable} ${serif.variable}`}>
      <DialProvider>
        <DialShell>{children}</DialShell>
      </DialProvider>
    </div>
  );
}
