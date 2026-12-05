import type { Metadata } from "next";
import { card, Eyebrow } from "../_ui/kit";
import { LensSentence } from "../_ui/lens";
import { SignupForm } from "../_ui/SignupForm";

export const metadata: Metadata = { title: "Sign up free", robots: { index: false, follow: false } };

export default function Signup() {
  return (
    <div className="grid gap-x-10 gap-y-8 pt-8 sm:pt-14 lg:grid-cols-[minmax(0,1fr)_24rem] lg:items-start">
      <div className="space-y-5">
        <Eyebrow>Free account</Eyebrow>
        <h1 className="font-l-display text-[clamp(2.75rem,13vw,6rem)] leading-[0.9] font-extrabold tracking-[-0.05em]">Keep your lens.</h1>
        <p className="max-w-[34rem] text-[1.125rem] leading-snug text-l-muted sm:text-[1.25rem]">
          An account remembers who&apos;s going and when, on every device, and keeps every conversation with the planner.
        </p>
        <div className={card}>
          <Eyebrow>What we&apos;d save</Eyebrow>
          <LensSentence className="mt-2 text-[clamp(1.35rem,6vw,2rem)]" />
        </div>
      </div>
      <div className={card}>
        <SignupForm />
      </div>
    </div>
  );
}
