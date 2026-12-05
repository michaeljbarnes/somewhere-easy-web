import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { destinations, getDestination, isFullGuide } from "@/app/concepts/_shared/content";
import { cGuide, cSignup } from "../../../_shared/paths";
import { DECISIONS, type DecisionKey } from "../../_ui/decisions";
import { Desk } from "../../_ui/Desk";

type Params = { slug: string };

export const dynamicParams = false;

export function generateStaticParams(): Params[] {
  return destinations.map((d) => ({ slug: d.slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const d = getDestination((await params).slug);
  return d ? { title: `Plan ${d.name} with the planner`, robots: { index: false, follow: false } } : {};
}

export default async function ChatPage({ params }: { params: Promise<Params> }) {
  const d = getDestination((await params).slug);
  if (!d) notFound();
  const full = isFullGuide(d);
  const hrefs = full ? (Object.fromEntries(DECISIONS.map((x) => [x.key, cGuide(1, d, x.tab)])) as Record<DecisionKey, string>) : null;
  const starters = full
    ? [`Is ${d.name} right for us?`, `When should we go to ${d.name}?`, `Where should we stay in ${d.name}?`, `What should we book first?`]
    : [`Where in ${d.name} should we go first?`, `When is ${d.name} at its best?`, `Plan a first trip to ${d.name} for us`];

  return <Desk slug={d.slug} name={d.name} guideHref={cGuide(1, d)} hrefs={hrefs} starters={starters} loginHref={`${cSignup(1)}?mode=login`} />;
}
