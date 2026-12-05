import type { MetadataRoute } from "next";
import { destinations, guidePath, isFullGuide } from "@/lib/content";
import { allRankings } from "@/lib/rankings";
import { hoodPairPath, hoodPairs, placePairPath, placePairs } from "@/lib/compare";
import { TABS } from "@/lib/types";
import { SITE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const urls: MetadataRoute.Sitemap = [{ url: SITE_URL }, { url: `${SITE_URL}/guides` }, { url: `${SITE_URL}/best` }];
  for (const d of destinations) {
    urls.push({ url: `${SITE_URL}${guidePath(d)}`, lastModified: d.lastVerified });
    if (isFullGuide(d)) {
      for (const t of TABS) if (t.key) urls.push({ url: `${SITE_URL}${guidePath(d, t.key)}`, lastModified: d.lastVerified });
    }
  }
  for (const r of allRankings()) urls.push({ url: `${SITE_URL}/best/${r.slug}` });
  urls.push({ url: `${SITE_URL}/compare` }, { url: `${SITE_URL}/compare/neighborhoods` });
  for (const [a, b] of placePairs()) urls.push({ url: `${SITE_URL}${placePairPath(a, b)}` });
  for (const [a, b] of hoodPairs()) urls.push({ url: `${SITE_URL}${hoodPairPath(a, b)}` });
  return urls;
}
