import { notFound, redirect } from "next/navigation";
import { destinations, getDestination } from "@/app/concepts/_shared/content";
import { cGuide } from "../../../_shared/paths";

// In this direction the planner is a panel on every page, not a page of its
// own. A chat link opens the guide with the panel already up.

type Params = { slug: string };

export const dynamicParams = false;

export function generateStaticParams(): Params[] {
  return destinations.map((d) => ({ slug: d.slug }));
}

export default async function ChatRedirect({ params }: { params: Promise<Params> }) {
  const d = getDestination((await params).slug);
  if (!d) notFound();
  redirect(`${cGuide(2, d)}?chat=open`);
}
