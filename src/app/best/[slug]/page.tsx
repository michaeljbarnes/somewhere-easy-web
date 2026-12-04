import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { allRankings, getRanking } from "@/lib/rankings";
import { guidePath } from "@/lib/content";
import { DestinationCard } from "@/components/DestinationCard";
import { SITE_URL } from "@/lib/site";

export function generateStaticParams() {
  return allRankings().map((r) => ({ slug: r.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const r = getRanking((await params).slug);
  if (!r) return {};
  return { title: r.title, description: r.intro, alternates: { canonical: `/best/${r.slug}` } };
}

export default async function RankingPage({ params }: { params: Promise<{ slug: string }> }) {
  const r = getRanking((await params).slug);
  if (!r) notFound();
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: r.title,
    itemListElement: r.items.map((x, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: x.destination.name,
      url: `${SITE_URL}${guidePath(x.destination)}`,
    })),
  };
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-4xl">{r.title}</h1>
        <p className="text-muted">{r.intro}</p>
      </div>
      <ol className="grid gap-3 md:grid-cols-2">
        {r.items.map((x, i) => (
          <li key={x.destination.slug}>
            <DestinationCard d={x.destination} rank={i + 1} note={x.note} />
          </li>
        ))}
      </ol>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </div>
  );
}
