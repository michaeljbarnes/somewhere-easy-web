import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { comparablePlaces, resolvePlacePair } from "@/lib/compare";
import { summarize } from "@/lib/ratings";
import { C2CompareClient } from "@/components/concepts/c2/C2CompareClient";
import { generateConceptCompareParams } from "@/components/concepts/shared";

type Params = { pair: string };

export function generateStaticParams(): Params[] {
  return generateConceptCompareParams();
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const r = resolvePlacePair((await params).pair);
  if (!r) return {};
  const [a, b] = r;
  return {
    title: `${a.name} vs ${b.name} — The Trip Brief`,
    description: `Side-by-side comparison of ${a.name} and ${b.name} tailored to your trip profile and travel month.`,
  };
}

export default async function Concept2ComparePage({ params }: { params: Promise<Params> }) {
  const r = resolvePlacePair((await params).pair);
  if (!r) notFound();
  const [a, b] = r;
  const options = comparablePlaces().map((d) => ({ slug: d.slug, name: d.name }));

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <nav aria-label="Breadcrumb" className="text-xs text-[var(--c2-muted)]">
          <Link href="/concepts/2" className="hover:text-[var(--c2-accent)]">
            Home
          </Link>{" "}
          / <span className="font-medium text-[var(--c2-ink)]">Compare</span>
        </nav>
        <h1 className="c2-editorial text-4xl sm:text-5xl">
          {a.name} <span className="italic text-[var(--c2-muted)]">vs</span> {b.name}
        </h1>
        <p className="max-w-2xl text-base text-[var(--c2-muted)]">
          Switch traveler profile or month below so the guide sorts the trade-offs for your trip and hands them to the
          planner.
        </p>
      </header>
      <C2CompareClient a={a} b={b} ra={summarize(a)} rb={summarize(b)} options={options} />
    </div>
  );
}
