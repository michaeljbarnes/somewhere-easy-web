import type { Metadata } from "next";
import { Cormorant_Garamond, Figtree } from "next/font/google";
import { PostcardShell } from "@/concepts/postcard/shell";

const display = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["500", "600"],
  variable: "--font-post-display",
  display: "swap",
});
const sans = Figtree({ subsets: ["latin"], variable: "--font-post-sans", display: "swap" });

export const metadata: Metadata = {
  title: { default: "The Postcard", template: "%s · Postcard" },
  description: "Photo-led destination guides, with a quiet invitation to plan.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`${display.variable} ${sans.variable}`}>
      <PostcardShell>{children}</PostcardShell>
    </div>
  );
}
