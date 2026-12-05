import type { Metadata } from "next";
import { FieldHome } from "@/concepts/field/home";

export const metadata: Metadata = { title: "Field guides" };

export default function Page() {
  return <FieldHome />;
}
