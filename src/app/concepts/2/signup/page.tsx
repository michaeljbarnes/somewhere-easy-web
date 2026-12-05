import type { Metadata } from "next";
import { AlmanacSignup } from "@/concepts/almanac/signup";

export const metadata: Metadata = { title: "Sign up free", robots: { index: false } };

export default async function Page({ searchParams }: { searchParams: Promise<{ place?: string }> }) {
  const sp = await searchParams;
  return <AlmanacSignup place={sp.place ?? "rome"} />;
}
