import type { Metadata } from "next";
import { AlmanacCompare } from "@/concepts/almanac/compare";

export const metadata: Metadata = {
  title: "Rome vs London",
  description: "Compare Rome and London on ease, timing, cost and who each suits.",
};

export default function Page() {
  return <AlmanacCompare />;
}
