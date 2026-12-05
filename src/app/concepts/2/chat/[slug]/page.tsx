import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { destinations, getDestination } from "../../../_shared/content";
import { chatInvite } from "../../../_shared/editorial";
import { cGuide, cSignup } from "../../../_shared/paths";
import { PlannerChat } from "../../../_shared/PlannerChat";
import { Crumbs, Icon, link, prose, type } from "../../_ui/kit";
import { chatSkin } from "../../_ui/skin";

type Params = { slug: string };

export const dynamicParams = false;

export function generateStaticParams(): Params[] {
  return destinations.map((d) => ({ slug: d.slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const d = getDestination((await params).slug);
  return d ? { title: `Chat with us about ${d.name}`, robots: { index: false, follow: false } } : {};
}

export default async function ChatPage({ params }: { params: Promise<Params> }) {
  const d = getDestination((await params).slug);
  if (!d) notFound();
  return (
    <div className="mx-auto max-w-[44rem] pt-4">
      <Crumbs d={d} here="Chat" />
      <p className={`${type} mt-7 flex items-center gap-2 text-f-soft`}>
        <Icon name="chat" className="size-[1.125rem] text-f-ink" />
        Chat with us
      </p>
      <h1 className="mt-3 text-[clamp(2.3rem,9.5vw,4rem)] leading-[0.96] font-extrabold tracking-[-0.025em] text-balance [font-stretch:82%]">Want us to plan {d.name} for you?</h1>
      <p className={`${prose} mt-4 max-w-[38rem]`}>
        Tell us who&apos;s going and when. We answer from the {d.name} guide, and we&apos;ll say so when something changes often, like prices or entry rules.
      </p>
      <PlannerChat slug={d.slug} name={d.name} starters={chatInvite(d).starters} loginHref={`${cSignup(2)}?mode=login`} skin={chatSkin} storeKey="c2" />
      <p className="mt-10 text-[0.9375rem] font-semibold">
        <Link href={cGuide(2, d)} className={link}>
          <span aria-hidden>← </span>Back to the {d.name} guide
        </Link>
      </p>
    </div>
  );
}
