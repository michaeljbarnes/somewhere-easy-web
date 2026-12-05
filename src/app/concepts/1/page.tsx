import type { Metadata } from "next";
import { SundayHome } from "@/concepts/sunday/home";

export const metadata: Metadata = { title: "Sunday guides" };

export default function Page() {
  return <SundayHome />;
}
