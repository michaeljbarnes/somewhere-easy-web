import type { Metadata } from "next";
import { FieldCompare } from "@/concepts/field/compare";

export const metadata: Metadata = {
  title: "Rome vs London",
  description: "A friendly comparison of Rome and London: when to go, where to stay, and what we would book.",
};

export default function Page() {
  return <FieldCompare />;
}
