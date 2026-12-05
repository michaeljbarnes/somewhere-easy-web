import type { Metadata } from "next";
import { Outfit, Source_Serif_4 } from "next/font/google";
import { DraftProvider } from "@/concepts/board/draft";
import { BoardShell } from "@/concepts/board/shell";

const sans = Outfit({ subsets: ["latin"], variable: "--font-board-sans", display: "swap" });
const serif = Source_Serif_4({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-board-serif",
  display: "swap",
});

export const metadata: Metadata = {
  title: { default: "The Decision Board", template: "%s · The Decision Board" },
  description: "Settle a trip one decision at a time.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`${sans.variable} ${serif.variable}`}>
      <DraftProvider>
        <BoardShell>{children}</BoardShell>
      </DraftProvider>
    </div>
  );
}
