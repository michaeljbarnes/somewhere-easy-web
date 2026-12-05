import type { Metadata } from "next";
import { PostcardHome } from "@/concepts/postcard/home";

export const metadata: Metadata = { title: "Postcard guides" };

export default function Page() {
  return <PostcardHome />;
}
