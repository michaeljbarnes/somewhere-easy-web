import type { Metadata } from "next";
import { Fraunces, Nunito } from "next/font/google";
import { FieldShell } from "@/concepts/field/shell";

const display = Fraunces({ subsets: ["latin"], variable: "--font-field-display", display: "swap" });
const sans = Nunito({ subsets: ["latin"], variable: "--font-field-sans", display: "swap" });

export const metadata: Metadata = {
  title: { default: "The Field Guide", template: "%s · Field Guide" },
  description: "Warm field notes for a destination, with a quiet offer to book.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`${display.variable} ${sans.variable}`}>
      <FieldShell>{children}</FieldShell>
    </div>
  );
}
