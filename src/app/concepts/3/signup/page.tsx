import type { Metadata } from "next";
import { BoardSignup } from "@/concepts/board/signup";

export const metadata: Metadata = { title: "Sign up free", robots: { index: false } };

export default async function Page({ searchParams }: { searchParams: Promise<{ place?: string }> }) {
  const sp = await searchParams;
  return <BoardSignup place={sp.place ?? "rome"} />;
}
