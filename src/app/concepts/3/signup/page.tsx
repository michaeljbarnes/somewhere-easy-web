import type { Metadata } from "next";
import { SignupGate } from "@/components/concepts/SignupGate";
export const metadata: Metadata = { title: "Sign up free — concept 3", robots: { index: false } };
export default function Page() { return <SignupGate concept={3} base="/concepts/3" />; }
