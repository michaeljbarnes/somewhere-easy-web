import type { Destination, TabKey } from "@/lib/types";
import { chatInvite } from "@/lib/editorial";
import { ChatInvite } from "./Chat";

/** The invitation to chat about a place, with a couple of questions that fit the page it is on. */
export function AskUs({ d, tab = "", className = "mt-12" }: { d: Destination; tab?: TabKey; className?: string }) {
  return <ChatInvite slug={d.slug} name={d.name} invite={chatInvite(d, tab)} className={className} />;
}
