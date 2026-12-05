import type { Metadata } from "next";
import { PostcardItaly } from "@/concepts/postcard/italy";

export const metadata: Metadata = { title: "Italy", description: "A country guide to Italy for US travelers." };

export default function Page() {
  return <PostcardItaly />;
}
