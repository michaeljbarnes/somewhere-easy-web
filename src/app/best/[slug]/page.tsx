import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { allRankings, getRanking } from "@/lib/rankings";
import { guidePath, isFullGuide } from "@/lib/content";
import { shown } from "@/lib/shown";
import { SITE_URL } from "@/lib/site";
import { Trail } from "@/components/Chrome";
import { RowLink, Rows, SampleNote, Sheet, title } from "@/components/kit";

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
    <>
      <Trail links={[{ name: "Best of", href: "/best" }]} here={r.title} />
      <header className="pt-6 pb-10 sm:pt-9 sm:pb-14">
        <h1 className={title}>{r.title}</h1>
        <p className="mt-4 max-w-[38rem] text-[1.25rem] leading-[1.45] text-pretty sm:text-[1.375rem]">{r.intro}</p>
      </header>
      <Sheet>
        <div className="py-10 sm:py-14">
          <Rows ordered className="max-w-[46rem]">
            {r.items.map((x, i) => {
              const d = shown(x.destination);
              return (
                <RowLink
                  key={d.slug}
                  href={guidePath(d)}
                  n={i + 1}
                  title={d.name}
                  tag={isFullGuide(d) ? "Full guide" : "In brief"}
                  text={x.note ? `${x.note}. ${d.summary}` : d.summary}
                />
              );
            })}
          </Rows>
          <SampleNote className="mt-6">The order comes from sample reviews for now. Real ones will replace them.</SampleNote>
        </div>
      </Sheet>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </>
  );
}
