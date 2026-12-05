import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GUIDE_TABS, city, isGuideTab, isPlaceSlug, presentationSummary } from "@/concepts/shared/facts";
import { PostcardGuide } from "@/concepts/postcard/guide";

type Params = { place: string; tab: string };

export function generateStaticParams(): Params[] {
  const tabs = GUIDE_TABS.map((item) => item.key).filter(Boolean);
  return ["rome", "london"].flatMap((place) => tabs.map((tab) => ({ place, tab })));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { place, tab } = await params;
  if (!isPlaceSlug(place) || !isGuideTab(tab) || !tab) return {};
  const d = city(place);
  const label = GUIDE_TABS.find((item) => item.key === tab)?.label ?? tab;
  return { title: `${d.name}: ${label}`, description: presentationSummary(d) };
}

export default async function Page({ params }: { params: Promise<Params> }) {
  const { place, tab } = await params;
  if (!isPlaceSlug(place) || !isGuideTab(tab) || !tab) notFound();
  return <PostcardGuide place={place} tab={tab} />;
}
