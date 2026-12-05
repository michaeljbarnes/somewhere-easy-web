import type { Metadata } from "next";
import Link from "next/link";
import { ChatInvite } from "@/components/concepts/ChatInvite";
import { Stamp } from "@/components/concepts/FldShell";
import { SampleLine } from "@/components/concepts/shared";
export const metadata: Metadata = { title: "Chat with us about Rome", description: "Ask us anything about Rome. First chat free, friendly always.", robots: { index: false } };
export default function ChatPage() {
  return (
    <div className="mx-auto max-w-2xl pt-8">
      <Stamp>From the notebook’s back page</Stamp>
      <h1 className="mt-4 font-serif text-5xl leading-tight font-black text-fld-green-deep">Ask us anything about Rome.</h1>
      <p className="mt-3 text-lg leading-relaxed text-fld-ink/85">This little invitation lives at the end of our Rome notes. Tap it and a friendly chat opens right here — ask about months, neighborhoods, or hand us the whole trip to plan.</p>
      <div className="mt-6"><ChatInvite concept={2} base="/concepts/2" /></div>
      <p className="mt-4 text-sm text-fld-ink/70">Back to <Link href="/concepts/2/rome" className="font-bold text-fld-green underline">the Rome notes</Link> whenever you like.</p>
      <div className="mt-6"><SampleLine /></div>
    </div>
  );
}
