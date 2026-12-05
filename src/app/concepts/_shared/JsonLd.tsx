import type { Destination } from "@/lib/types";
import { crumbsJsonLd } from "./guides";

/** Breadcrumb structured data for a guide page, pointing at the live URLs. */
export function BreadcrumbLd({ d }: { d: Destination }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: crumbsJsonLd(d) }} />;
}
