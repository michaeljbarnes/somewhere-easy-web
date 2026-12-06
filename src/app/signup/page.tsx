import type { Metadata } from "next";
import { Stamp, title } from "@/components/kit";
import { SignupForm } from "@/components/SignupForm";

export const metadata: Metadata = { title: "Sign up free", robots: { index: false } };

export default function Signup() {
  return (
    <div className="mx-auto max-w-[30rem] pt-10 pb-6 sm:pt-16">
      <Stamp>Free account</Stamp>
      <h1 className={`${title} mt-4`}>Keep planning with us.</h1>
      <p className="mt-4 text-[1.125rem] leading-relaxed">A free account keeps your chats, so you can pick up where you left off, save places and review your trips.</p>
      {/* Accounts are not wired up yet; this is the screen the chat and reviews send people to. */}
      <div className="-mx-4 mt-8 border-y-[1.5px] border-ink bg-land px-4 py-7 sm:mx-0 sm:border-x-[1.5px] sm:px-8">
        <SignupForm />
      </div>
      <p className="mt-5 text-base leading-relaxed text-soft">Already have an account? Sign-in is coming in the next build.</p>
    </div>
  );
}
