import type { Metadata } from "next";
import Link from "next/link";
import { cpath } from "../../_shared/paths";
import { SignupForm } from "../../_shared/SignupForm";
import { caps, lede, link, wrap } from "../_ui/kit";
import { chatSkin } from "../_ui/skin";

export const metadata: Metadata = { title: "Sign up free", robots: { index: false, follow: false } };

export default function Signup() {
  return (
    <div className={`${wrap} border-t border-p-seam pt-10 sm:pt-16`}>
      <div className="mx-auto max-w-[40rem]">
        <div className="text-center">
          <p className={`${caps} text-p-brass`}>Free account</p>
          <h1 className="mt-4 text-[clamp(2.4rem,10vw,4.25rem)] leading-[1.04] font-extralight tracking-[-0.015em] text-balance">Plan with a free account</h1>
          <p className={`${lede} mx-auto mt-5 max-w-[32rem] text-pretty`}>Keep chatting with us, save the places you like and pick up where you left off, on any device.</p>
        </div>
        <div data-card className="mt-10 bg-p-card px-5 py-8 text-p-ink sm:px-9 sm:py-10">
          <SignupForm skin={chatSkin.signup} />
        </div>
        <p className="mt-8 text-center text-[1rem]">
          <Link href={cpath(3)} className={link}>
            <span aria-hidden>← </span>Back to the guides
          </Link>
        </p>
      </div>
    </div>
  );
}
