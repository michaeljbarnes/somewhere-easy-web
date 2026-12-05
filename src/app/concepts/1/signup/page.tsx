import type { Metadata } from "next";
import { Label, Mark, Reason } from "../_ui/kit";
import { LastBrief } from "../_ui/LastBrief";
import { SignupForm } from "../_ui/SignupForm";

export const metadata: Metadata = { title: "Sign up free", robots: { index: false, follow: false } };

export default function Signup() {
  return (
    <div className="grid gap-x-14 gap-y-10 pt-10 sm:pt-16 lg:grid-cols-[minmax(0,1fr)_23rem] lg:items-start">
      <div className="space-y-6">
        <Label>Free account</Label>
        <h1 className="font-b-display text-[clamp(2.75rem,12vw,5.5rem)] leading-[0.96] tracking-[-0.03em] text-balance">
          Keep your <Mark>brief</Mark>.
        </h1>
        <Reason>Save what you&apos;ve decided, keep talking to the planner and pick up where you left off, on any device.</Reason>
        <div className="max-w-[34rem]">
          <SignupForm />
        </div>
      </div>
      <LastBrief />
    </div>
  );
}
