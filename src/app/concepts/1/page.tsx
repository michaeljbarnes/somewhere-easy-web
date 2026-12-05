import type { Metadata } from "next";
import { DialHome } from "@/concepts/dial/home";

export const metadata: Metadata = { title: "How much we take on" };

export default async function Page({ searchParams }: { searchParams: Promise<{ setting?: string }> }) {
  const sp = await searchParams;
  return <DialHome forceSetting={sp.setting === "1"} />;
}
