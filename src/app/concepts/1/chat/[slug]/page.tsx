import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { destinations, getDestination } from "../../../_shared/content";
import { chatInvite } from "../../../_shared/editorial";
import { cGuide, cSignup } from "../../../_shared/paths";
import { PlannerChat } from "../../../_shared/PlannerChat";
import { Crumbs, inkOf, Kicker, link, prose } from "../../_ui/kit";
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
    <div data-ink={inkOf(d)} className="mx-auto max-w-[46rem] pt-6 sm:pt-8">
      <Crumbs d={d} here="Chat" />
      <Kicker className="mt-8">Chat with us</Kicker>
      <h1 className="mt-3 font-s-display text-[clamp(2.4rem,10vw,4.5rem)] leading-[0.98] font-normal tracking-[-0.025em] text-balance">
        Want us to plan {d.name} for you?
      </h1>
      <p className={`${prose} mt-4 max-w-[38rem] text-s-soft`}>
        Tell us who&apos;s going and when. We answer from the {d.name} guide, and we&apos;ll say so when something changes often, like prices or entry
        rules.
      </p>
      <PlannerChat slug={d.slug} name={d.name} starters={chatInvite(d).starters} loginHref={`${cSignup(1)}?mode=login`} skin={chatSkin} storeKey="c1" />
      <p className="mt-10 font-s-label text-[13px]">
        <Link href={cGuide(1, d)} className={link}>
          Back to the {d.name} guide
        </Link>
      </p>
    </div>
  );
}
