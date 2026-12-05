import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { city, isPlaceSlug } from "@/concepts/shared/facts";
import { AlmanacGuide } from "@/concepts/almanac/guide";

type Params = { place: string };

export function generateStaticParams(): Params[] {
  return [{ place: "rome" }, { place: "london" }];
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { place } = await params;
  if (!isPlaceSlug(place)) return {};
  const d = city(place);
  return { title: `${d.name} travel guide`, description: d.summary };
}

export default async function Page({ params }: { params: Promise<Params> }) {
  const { place } = await params;
  if (!isPlaceSlug(place)) notFound();
  return <AlmanacGuide place={place} tab="" />;
}
