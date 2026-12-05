import type { Metadata } from "next";
import { BoardChat } from "@/concepts/board/chat";

export const metadata: Metadata = { title: "Chat about this place", robots: { index: false } };

export default async function Page({ searchParams }: { searchParams: Promise<{ place?: string }> }) {
  const sp = await searchParams;
  return <BoardChat place={sp.place ?? "rome"} />;
}
