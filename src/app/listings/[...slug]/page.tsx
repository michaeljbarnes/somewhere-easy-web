import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { Destination } from "@/lib/types";
import { ancestry, getDestination } from "@/lib/content";
import { BROWSE, SEARCH } from "@/lib/listings/paths";
import type { SearchParams } from "@/lib/listings/query";
import { repo } from "@/lib/listings/repository";
import { LISTING_CATEGORIES, type ListingCategory } from "@/lib/listings/types";
import { shown } from "@/lib/shown";
import { BrowsePage, browseMetadata } from "@/components/listings/BrowsePage";
import { SearchPage, searchMetadata } from "@/components/listings/SearchPage";

// The full lists and the city search. People reach them under /guides (see the
// rewrites in next.config.ts):
//
//   /guides/europe/italy/rome/things-to-do/all   is served by   /listings/europe/italy/rome/things-to-do/all
//   /guides/europe/italy/rome/search             is served by   /listings/europe/italy/rome/search
//
// They live apart from the guide pages because their filters are in the
// address, so each one is made on request, while guides and single listings
// are built ahead of time.

type Props = { params: Promise<{ slug: string[] }>; searchParams: Promise<SearchParams> };

type Route = { kind: "browse"; d: Destination; category: ListingCategory } | { kind: "search"; d: Destination };

async function resolve(segments: string[]): Promise<Route | null> {
  const last = segments[segments.length - 1];
  const category = last === BROWSE ? LISTING_CATEGORIES.find((c) => c === segments[segments.length - 2]) : undefined;
  if (!category && last !== SEARCH) return null;
  const path = segments.slice(0, category ? -2 : -1);
  const d = getDestination(path[path.length - 1] ?? "");
  if (!d || ancestry(d).map((x) => x.slug).join("/") !== path.join("/")) return null;
  if (!(await repo().listings.cities()).includes(d.slug)) return null;
  return category ? { kind: "browse", d, category } : { kind: "search", d };
}

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const r = await resolve((await params).slug);
  if (!r) return {};
  return r.kind === "browse" ? browseMetadata(shown(r.d), r.category, await searchParams) : searchMetadata(shown(r.d), await searchParams);
}

export default async function ListsPage({ params, searchParams }: Props) {
  const r = await resolve((await params).slug);
  if (!r) notFound();
  const d = shown(r.d);
  return r.kind === "browse" ? <BrowsePage d={d} category={r.category} params={await searchParams} /> : <SearchPage d={d} params={await searchParams} />;
}
