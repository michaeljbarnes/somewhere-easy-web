import type { Metadata } from "next";
import { DialItaly } from "@/concepts/dial/italy";

export const metadata: Metadata = { title: "Italy", description: "Art, food and coastline in one long, easy-to-love country." };

export default function Page() {
  return <DialItaly />;
}
