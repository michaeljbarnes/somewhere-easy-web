import type { Metadata } from "next";
import { DialSignup } from "@/concepts/dial/signup";

export const metadata: Metadata = { title: "Sign up free", robots: { index: false } };

export default async function Page({ searchParams }: { searchParams: Promise<{ place?: string }> }) {
  const sp = await searchParams;
  return <DialSignup place={sp.place ?? "rome"} />;
}
