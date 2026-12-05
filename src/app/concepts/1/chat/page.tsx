import type { Metadata } from "next";
import Link from "next/link";
import { ChatInvite } from "@/components/concepts/ChatInvite";
import { SampleLine } from "@/components/concepts/shared";
export const metadata: Metadata = { title: "Chat with us about Rome", description: "A friendly chat about your Rome trip. First conversation free.", robots: { index: false } };
export default function ChatPage() {
  return (
    <div className="mx-auto max-w-2xl pt-10">
      <p className="text-xs font-bold tracking-[0.25em] uppercase text-sup-red"><Link href="/concepts/1/rome" className="hover:underline">Rome guide</Link> · Say hello</p>
      <h1 className="mt-3 font-serif text-5xl leading-tight font-black">Let’s talk about Rome.</h1>
      <p className="mt-4 font-serif text-xl leading-relaxed text-sup-muted italic">You’ll find this invitation throughout the guide. It opens a friendly chat — ask us anything, and if you’d like, we can plan and book the trip with you.</p>
      <div className="mt-8"><ChatInvite concept={1} base="/concepts/1" /></div>
      <p className="mt-4 text-sm text-sup-muted">Tap the button and the chat opens right here — no new page, no form to fill in first.</p>
      <div className="mt-8"><SampleLine /></div>
    </div>
  );
}
