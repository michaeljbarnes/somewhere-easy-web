import type { Metadata } from "next";
import Link from "next/link";
import { ChatInvite } from "@/components/concepts/ChatInvite";
import { SampleLine } from "@/components/concepts/shared";
export const metadata: Metadata = { title: "Chat with us about Rome", description: "A quiet invitation: ask us about Rome, or let us plan it for you. First chat free.", robots: { index: false } };
export default function ChatPage() {
  return (
    <div className="bg-pst-night -mx-4 px-4 py-10 text-white sm:-mx-7 sm:px-7 lg:-mx-10 lg:px-10">
      <div className="mx-auto max-w-2xl">
        <p className="text-[11px] font-bold tracking-[0.3em] uppercase text-white/70"><Link href="/concepts/3/rome" className="underline">Rome guide</Link> · Quietly, here if you want us</p>
        <h1 className="mt-3 font-serif text-5xl leading-tight font-bold">Shall we plan Rome for you?</h1>
        <p className="mt-3 leading-relaxed text-white/80">This is the small invitation you’ll have seen at the foot of the guide. Tap it, and a friendly chat opens — ask a question, or hand us the whole trip and simply arrive.</p>
        <div className="mt-6"><ChatInvite concept={3} base="/concepts/3" dark /></div>
        <div className="mt-8 opacity-80"><SampleLine /></div>
      </div>
    </div>
  );
}
