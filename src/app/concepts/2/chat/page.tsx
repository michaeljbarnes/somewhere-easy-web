import type { Metadata } from "next";
import { GuideChat } from "@/concepts/shared/chat-ui";

export const metadata: Metadata = { title: "Chat with us", robots: { index: false } };

export default async function Page({ searchParams }: { searchParams: Promise<{ place?: string }> }) {
  const sp = await searchParams;
  return <GuideChat concept={2} place={sp.place ?? "rome"} />;
}
