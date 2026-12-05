import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { destinations, getDestination } from "../../../_shared/content";
import { chatInvite } from "../../../_shared/editorial";
import { cGuide, cSignup } from "../../../_shared/paths";
import { PlannerChat } from "../../../_shared/PlannerChat";
import { caps, Crumbs, lede, link, wrap } from "../../_ui/kit";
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
    <div className={`${wrap} border-t border-p-seam pt-8 sm:pt-12`}>
      <div className="mx-auto max-w-[44rem]">
        <div className="text-center">
          <Crumbs d={d} here="Chat" />
          <p className={`${caps} mt-6 text-p-brass`}>Chat with us</p>
          <h1 className="mt-4 text-[clamp(2.1rem,8.4vw,3.5rem)] leading-[1.06] font-extralight tracking-[-0.015em] text-balance">Want us to plan {d.name} for you?</h1>
          <p className={`${lede} mx-auto mt-5 max-w-[38rem] text-pretty`}>
            Tell us who&apos;s going and when. We answer from the {d.name} guide, and we&apos;ll say so when something changes often, like prices or entry rules.
          </p>
        </div>
        <PlannerChat slug={d.slug} name={d.name} starters={chatInvite(d).starters} loginHref={`${cSignup(3)}?mode=login`} skin={chatSkin} storeKey="c3" />
        <p className="mt-12 text-center text-[1rem]">
          <Link href={cGuide(3, d)} className={link}>
            <span aria-hidden>← </span>Back to the {d.name} guide
          </Link>
        </p>
      </div>
    </div>
  );
}
