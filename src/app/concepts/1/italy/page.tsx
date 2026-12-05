import type { Metadata } from "next";
import { SundayItaly } from "@/concepts/sunday/italy";

export const metadata: Metadata = { title: "Italy", description: "A country guide to Italy for US travelers." };

export default function Page() {
  return <SundayItaly />;
}
