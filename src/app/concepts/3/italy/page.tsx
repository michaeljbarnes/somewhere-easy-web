import type { Metadata } from "next";
import { BoardItaly } from "@/concepts/board/italy";

export const metadata: Metadata = { title: "Italy", description: "Art, food and coastline in one long, easy-to-love country." };

export default function Page() {
  return <BoardItaly />;
}
