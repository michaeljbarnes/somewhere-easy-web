import type { Metadata } from "next";
import { BoardHome } from "@/concepts/board/home";

export const metadata: Metadata = { title: "Five decisions, then a trip" };

export default function Page() {
  return <BoardHome />;
}
