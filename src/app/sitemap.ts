import type { MetadataRoute } from "next";
import { destinations, guidePath, isFullGuide } from "@/lib/content";
import { allRankings } from "@/lib/rankings";
import { hoodPairPath, hoodPairs, placePairPath, placePairs } from "@/lib/compare";
import { TABS } from "@/lib/types";
import { SITE_URL } from "@/lib/site";
import { browsePath, listingPath } from "@/lib/listings/paths";
import { repo } from "@/lib/listings/repository";
import { LISTING_CATEGORIES } from "@/lib/listings/types";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const urls: MetadataRoute.Sitemap = [{ url: SITE_URL }, { url: `${SITE_URL}/guides` }, { url: `${SITE_URL}/best` }];
  for (const d of destinations) {
    urls.push({ url: `${SITE_URL}${guidePath(d)}`, lastModified: d.lastVerified });
    if (isFullGuide(d)) {
      for (const t of TABS) if (t.key) urls.push({ url: `${SITE_URL}${guidePath(d, t.key)}`, lastModified: d.lastVerified });
    }
  }
  // Every category's full list, and every listing's own page. Filtered lists and search are left out.
  const { listings } = repo();
  for (const city of await listings.cities()) {
    const counts = await listings.counts(city);
    for (const c of LISTING_CATEGORIES) if (counts[c]) urls.push({ url: `${SITE_URL}${browsePath(city, c)}` });
  }
  for (const key of await listings.keys()) urls.push({ url: `${SITE_URL}${listingPath(key)}` });
  for (const r of allRankings()) urls.push({ url: `${SITE_URL}/best/${r.slug}` });
  urls.push({ url: `${SITE_URL}/compare` }, { url: `${SITE_URL}/compare/neighborhoods` });
  for (const [a, b] of placePairs()) urls.push({ url: `${SITE_URL}${placePairPath(a, b)}` });
  for (const [a, b] of hoodPairs()) urls.push({ url: `${SITE_URL}${hoodPairPath(a, b)}` });
  return urls;
}
