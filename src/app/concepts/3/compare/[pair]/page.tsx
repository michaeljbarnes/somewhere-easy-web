import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { bestMonths } from "@/lib/content";
import { C3Layout } from "@/components/concepts/c3/C3Layout";
import { GuideChatInvite } from "@/components/concepts/GuideChatModal";
import {
  bookAheadPlaces,
  buildConceptCompareStaticParams,
  buildEditorialComparison,
  conceptGuidePath,
  currencySym,
  jfkFlightLabel,
  midDailyTotal,
  resolveComparePair,
} from "@/components/concepts/guideHelpers";
import { destinationPhotoKey, PHOTOS, photoSrc } from "@/components/concepts/photos";

export function generateStaticParams() {
  return buildConceptCompareStaticParams();
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ pair: string }>;
}): Promise<Metadata> {
  const { pair } = await params;
  const resolved = resolveComparePair(pair);
  if (!resolved) return { title: "Comparison not found" };
  const [a, b] = resolved;
  return {
    title: `${a.name} vs. ${b.name} — The Postcard & Friend`,
    description: `Comparing ${a.name} and ${b.name} on pace, food, seasons, and daily budget.`,
  };
}

export default async function Concept3ComparePage({
  params,
}: {
  params: Promise<{ pair: string }>;
}) {
  const { pair } = await params;
  const resolved = resolveComparePair(pair);
  if (!resolved) notFound();

  const [a, b] = resolved;
  const comp = buildEditorialComparison(a, b);
  const aMid = midDailyTotal(a);
  const bMid = midDailyTotal(b);
  const aPhoto = destinationPhotoKey(a.slug);
  const bPhoto = destinationPhotoKey(b.slug);

  return (
    <C3Layout activeNav="compare">
      <div className="border-b border-[var(--c3-border)] bg-[var(--c3-surface)]">
        <nav
          aria-label="Breadcrumb"
          className="mx-auto flex max-w-5xl items-center gap-2 px-5 py-1 text-sm text-[var(--c3-muted)] sm:px-8"
        >
          <Link href="/concepts/3" className="inline-flex min-h-[44px] items-center hover:text-[var(--c3-accent)]">
            Home
          </Link>
          <span aria-hidden>/</span>
          <span className="font-medium text-[var(--c3-ink)]">{a.name} vs. {b.name}</span>
        </nav>
      </div>

      <article className="mx-auto max-w-5xl space-y-12 px-5 pt-10 sm:px-8">
        <header className="max-w-3xl space-y-4">
          <h1 className="text-4xl font-semibold leading-[1.08] tracking-tight text-[var(--c3-ink)] sm:text-5xl">
            {a.name} vs. {b.name}
          </h1>
          <p className="text-lg leading-relaxed text-[var(--c3-body)]">{comp.editorsNote}</p>
        </header>

        <div className="grid gap-6 sm:grid-cols-2">
          <figure className="space-y-2">
            <div className="aspect-[16/10] w-full overflow-hidden rounded-lg bg-[var(--c3-tint)]">
              <img src={photoSrc(aPhoto, 900)} alt={PHOTOS[aPhoto].alt} loading="eager" className="h-full w-full object-cover" />
            </div>
            <figcaption className="text-sm text-[var(--c3-muted)]">
              {a.name} · Best in {bestMonths(a)}
            </figcaption>
          </figure>
          <figure className="space-y-2">
            <div className="aspect-[16/10] w-full overflow-hidden rounded-lg bg-[var(--c3-tint)]">
              <img src={photoSrc(bPhoto, 900)} alt={PHOTOS[bPhoto].alt} loading="eager" className="h-full w-full object-cover" />
            </div>
            <figcaption className="text-sm text-[var(--c3-muted)]">
              {b.name} · Best in {bestMonths(b)}
            </figcaption>
          </figure>
        </div>

        <section className="grid gap-8 border-y border-[var(--c3-border)] py-10 md:grid-cols-2">
          <div className="space-y-4">
            <h2 className="text-2xl font-semibold text-[var(--c3-ink)]">Pick {a.name} if…</h2>
            <ul className="space-y-3 text-base leading-relaxed text-[var(--c3-body)]">
              {comp.pickAWhen.map((line) => (
                <li key={line} className="flex gap-3">
                  <span className="mt-2.5 inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--c3-accent)]" />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
            <Link
              href={conceptGuidePath(3, a)}
              className="inline-flex min-h-[44px] items-center text-base font-medium text-[var(--c3-accent)] underline underline-offset-4"
            >
              Read the {a.name} guide →
            </Link>
          </div>

          <div className="space-y-4">
            <h2 className="text-2xl font-semibold text-[var(--c3-ink)]">Pick {b.name} if…</h2>
            <ul className="space-y-3 text-base leading-relaxed text-[var(--c3-body)]">
              {comp.pickBWhen.map((line) => (
                <li key={line} className="flex gap-3">
                  <span className="mt-2.5 inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--c3-accent)]" />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
            <Link
              href={conceptGuidePath(3, b)}
              className="inline-flex min-h-[44px] items-center text-base font-medium text-[var(--c3-accent)] underline underline-offset-4"
            >
              Read the {b.name} guide →
            </Link>
          </div>
        </section>

        <div className="max-w-3xl space-y-12">
          {comp.chapters.map((ch) => (
            <section key={ch.id} className="space-y-4 border-b border-[var(--c3-border)] pb-10">
              <h2 className="text-2xl font-semibold tracking-tight text-[var(--c3-ink)]">{ch.heading}</h2>
              <p className="text-base leading-relaxed text-[var(--c3-muted)]">{ch.intro}</p>
              <p className="text-base leading-relaxed text-[var(--c3-body)]">
                <strong className="font-semibold text-[var(--c3-ink)]">{ch.aHeading}:</strong> {ch.aCopy}
              </p>
              <p className="text-base leading-relaxed text-[var(--c3-body)]">
                <strong className="font-semibold text-[var(--c3-ink)]">{ch.bHeading}:</strong> {ch.bCopy}
              </p>
              <p className="text-base leading-relaxed text-[var(--c3-ink)]">
                <strong className="font-semibold text-[var(--c3-accent)]">Bottom line: </strong>
                {ch.takeaway}
              </p>
            </section>
          ))}

          <section className="space-y-4">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--c3-ink)]">Side by side</h2>
            <dl className="divide-y divide-[var(--c3-border)] rounded-lg border border-[var(--c3-border)] bg-[var(--c3-surface)] px-5">
              {[
                ["Best months", bestMonths(a), bestMonths(b)],
                ["Suggested stay", `${a.daysNeeded ?? "3 to 4"} days`, `${b.daysNeeded ?? "3 to 4"} days`],
                ["Mid daily budget", aMid ? `${currencySym(a)}${aMid}/day` : "—", bMid ? `${currencySym(b)}${bMid}/day` : "—"],
                ["Flight (JFK)", jfkFlightLabel(a) ?? "Varies", jfkFlightLabel(b) ?? "Varies"],
                [
                  "Reserve ahead",
                  bookAheadPlaces(a).map((p) => p.name).slice(0, 2).join(", ") || "Peak hotels",
                  bookAheadPlaces(b).map((p) => p.name).slice(0, 2).join(", ") || "UK ETA & hotels",
                ],
              ].map(([label, aVal, bVal]) => (
                <div key={label} className="grid gap-2 py-4 sm:grid-cols-3 sm:gap-4">
                  <dt className="text-sm font-medium text-[var(--c3-accent)]">{label}</dt>
                  <dd className="text-base text-[var(--c3-body)]">
                    <span className="text-[var(--c3-muted)]">{a.name}: </span>{aVal}
                  </dd>
                  <dd className="text-base text-[var(--c3-body)]">
                    <span className="text-[var(--c3-muted)]">{b.name}: </span>{bVal}
                  </dd>
                </div>
              ))}
            </dl>
          </section>

          <section className="space-y-4">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--c3-ink)]">Common questions</h2>
            <div className="divide-y divide-[var(--c3-border)] border-y border-[var(--c3-border)]">
              {comp.faqs.map((faq) => (
                <details key={faq.question} className="group py-4">
                  <summary className="flex min-h-[44px] cursor-pointer list-none items-center justify-between gap-4 text-lg font-semibold text-[var(--c3-ink)]">
                    <span>{faq.question}</span>
                    <span className="shrink-0 text-[var(--c3-accent)] transition group-open:rotate-45">+</span>
                  </summary>
                  <p className="mt-2 pb-2 text-base leading-relaxed text-[var(--c3-body)]">{faq.answer}</p>
                </details>
              ))}
            </div>
          </section>
        </div>

        <GuideChatInvite
          concept={3}
          slug={`${a.slug}-vs-${b.slug}`}
          name={`${a.name} vs. ${b.name}`}
          variant="postcard"
          heading={`Want help choosing between ${a.name} and ${b.name}?`}
          description="Tell us when you want to travel — we'll help pick the right fit and handle bookings whenever you're ready."
          ctaLabel={`Chat about ${a.name} vs. ${b.name}`}
          starters={[
            `Which is better in late October: ${a.name} or ${b.name}?`,
            `How many days would I need to visit both ${a.name} and ${b.name}?`,
          ]}
        />
      </article>
    </C3Layout>
  );
}
