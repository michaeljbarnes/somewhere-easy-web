import type { Metadata } from "next";
import Link from "next/link";
import { cpath } from "../../_shared/paths";
import { SignupForm } from "../../_shared/SignupForm";
import { Kicker, link, prose } from "../_ui/kit";
import { chatSkin } from "../_ui/skin";

export const metadata: Metadata = { title: "Sign up free", robots: { index: false, follow: false } };

export default function Signup() {
  return (
    <div className="mx-auto max-w-[40rem] pt-10 text-center sm:pt-16">
      <Kicker>Free account</Kicker>
      <h1 className="mt-3 font-s-display text-[clamp(2.75rem,12vw,5.5rem)] leading-[0.95] font-normal tracking-[-0.03em] text-balance">Plan with a free account</h1>
      <p className={`${prose} mx-auto mt-5 max-w-[32rem] text-s-soft italic`}>Keep chatting with us, save the places you like and pick up where you left off, on any device.</p>
      <div className="mt-9 border-y-2 border-s-ink py-7 text-left">
        <SignupForm skin={chatSkin.signup} />
      </div>
      <p className="mt-6 font-s-label text-[13px]">
        <Link href={cpath(1)} className={link}>
          Back to the guides
        </Link>
      </p>
    </div>
  );
}
