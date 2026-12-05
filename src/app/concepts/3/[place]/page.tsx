import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { city, isPlaceSlug, presentationSummary } from "@/concepts/shared/facts";
import { PostcardGuide } from "@/concepts/postcard/guide";

type Params = { place: string };

export function generateStaticParams(): Params[] {
  return [{ place: "rome" }, { place: "london" }];
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { place } = await params;
  if (!isPlaceSlug(place)) return {};
  const d = city(place);
  return { title: `${d.name} travel guide`, description: presentationSummary(d) };
}

export default async function Page({ params }: { params: Promise<Params> }) {
  const { place } = await params;
  if (!isPlaceSlug(place)) notFound();
  return <PostcardGuide place={place} tab="" />;
}
