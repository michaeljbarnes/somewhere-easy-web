import type { Metadata } from "next";
import { DialChat } from "@/concepts/dial/chat";

export const metadata: Metadata = { title: "Chat about this place", robots: { index: false } };

export default async function Page({ searchParams }: { searchParams: Promise<{ place?: string }> }) {
  const sp = await searchParams;
  return <DialChat place={sp.place ?? "rome"} />;
}
