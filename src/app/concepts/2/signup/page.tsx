import type { Metadata } from "next";
import Link from "next/link";
import { cpath } from "../../_shared/paths";
import { SignupForm } from "../../_shared/SignupForm";
import { link, prose, sheet, Stamp } from "../_ui/kit";
import { chatSkin } from "../_ui/skin";

export const metadata: Metadata = { title: "Sign up free", robots: { index: false, follow: false } };

export default function Signup() {
  return (
    <div className="mx-auto max-w-[38rem] pt-10 sm:pt-14">
      <p>
        <Stamp>Free account</Stamp>
      </p>
      <h1 className="mt-4 text-[clamp(2.75rem,12vw,5rem)] leading-[0.92] font-extrabold tracking-[-0.025em] text-balance [font-stretch:80%]">Plan with a free account</h1>
      <p className={`${prose} mt-5 max-w-[32rem]`}>Keep chatting with us, save the places you like and pick up where you left off, on any device.</p>
      <div className="relative mt-9">
        <span aria-hidden className="absolute -top-2.5 left-8 z-10 h-5 w-20 -rotate-2 bg-f-tape/90" />
        <div className={`${sheet} px-5 py-7 sm:px-8`}>
          <SignupForm skin={chatSkin.signup} />
        </div>
      </div>
      <p className="mt-6 text-[0.9375rem] font-semibold">
        <Link href={cpath(2)} className={link}>
          <span aria-hidden>← </span>Back to the guides
        </Link>
      </p>
    </div>
  );
}
