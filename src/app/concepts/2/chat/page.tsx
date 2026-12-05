import type { Metadata } from "next";
import { AlmanacChat } from "@/concepts/almanac/chat";

export const metadata: Metadata = { title: "Chat about this place", robots: { index: false } };

export default async function Page({ searchParams }: { searchParams: Promise<{ place?: string; passage?: string; chapter?: string }> }) {
  const sp = await searchParams;
  return <AlmanacChat place={sp.place ?? "rome"} passage={sp.passage} chapter={sp.chapter} />;
}
