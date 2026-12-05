import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { destinations, getDestination, isFullGuide } from "@/app/concepts/_shared/content";
import { cGuide, cSignup } from "../../../_shared/paths";
import { lineStyle } from "../../_ui/line";
import { Terminal } from "../../_ui/Terminal";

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
  const starters = isFullGuide(d)
    ? [`When should we go to ${d.name}?`, `Where should we stay in ${d.name}?`, "What should we book first?", `Plan our ${d.daysNeeded?.split(" ")[0] ?? "three"} days for us`]
    : [`Where in ${d.name} should we go first?`, `When is ${d.name} at its best?`, `Plan a first trip to ${d.name} for us`];
  return (
    <div style={lineStyle(d.slug)}>
      <Terminal slug={d.slug} name={d.name} guideHref={cGuide(3, d)} starters={starters} loginHref={`${cSignup(3)}?mode=login`} />
    </div>
  );
}
