import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

// Preview: block crawling until the sample content is replaced and fact checked.
// Flip to allow "/" at launch.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", disallow: "/" },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
