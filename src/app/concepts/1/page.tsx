import type { Metadata } from "next";
import { DialHome } from "@/concepts/dial/home";

export const metadata: Metadata = { title: "Ease, for this trip" };

export default async function Page({ searchParams }: { searchParams: Promise<{ setting?: string }> }) {
  const sp = await searchParams;
  return <DialHome forceSetting={sp.setting === "1"} />;
}
