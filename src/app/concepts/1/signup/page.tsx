import type { Metadata } from "next";
import { SignupGate } from "@/components/concepts/SignupGate";
export const metadata: Metadata = { title: "Sign up free — concept 1", robots: { index: false } };
export default function Page() { return <SignupGate concept={1} base="/concepts/1" />; }
