import type { Metadata } from "next";
import { GuideSignup } from "@/concepts/shared/chat-ui";

export const metadata: Metadata = { title: "Sign up free", robots: { index: false } };

export default async function Page({ searchParams }: { searchParams: Promise<{ place?: string }> }) {
  const sp = await searchParams;
  return <GuideSignup concept={3} place={sp.place ?? "rome"} />;
}
