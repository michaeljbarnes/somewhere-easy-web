import type { Metadata } from "next";
import { AlmanacHome } from "@/concepts/almanac/home";

export const metadata: Metadata = { title: "A travel almanac" };

export default function Page() {
  return <AlmanacHome />;
}
