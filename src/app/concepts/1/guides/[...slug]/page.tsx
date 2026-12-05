import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ancestry, bestMonths, children, getDestination, isFullGuide } from "@/lib/content";
import { summarize } from "@/lib/ratings";
import { TABS, type Destination, type TabKey } from "@/lib/types";
import { C1Layout } from "@/components/concepts/c1/C1Layout";
import { C1Photo } from "@/components/concepts/c1/C1Photo";
import { C1GuideTabBody } from "@/components/concepts/c1/C1GuideTabs";
import { GuideChatInvite } from "@/components/concepts/GuideChatModal";
import {
  buildConceptGuideStaticParams,
  conceptComparePath,
  conceptGuidePath,
  currencySym,
  editorialSummary,
  editorialWhyGo,
  friendlyChatStarters,
  friendlyTabIntro,
  jfkFlightLabel,
  midDailyTotal,
  rankDestinations,
} from "@/components/concepts/guideHelpers";
import { destinationPhotoKey, PHOTOS, photoSrc } from "@/components/concepts/photos";

const TAB_SET = new Set<string>(TABS.map((t) => t.key).filter(Boolean));

function resolveRoute(slugParts: string[]): { destination: Destination; tab: TabKey } | null {
  if (!slugParts.length) return null;
  const last = slugParts[slugParts.length - 1];
  const hasTab = TAB_SET.has(last);
  const tab = (hasTab ? last : "") as TabKey;
  const destSlug = hasTab ? slugParts[slugParts.length - 2] : last;
  if (!destSlug) return null;
  const destination = getDestination(destSlug);
  if (!destination) return null;
  if (tab && !isFullGuide(destination)) return null;
  return { destination, tab };
}

export function generateStaticParams() {
  return buildConceptGuideStaticParams();
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const resolved = resolveRoute(slug);
  if (!resolved) return { title: "Guide not found" };
  const tabMeta = TABS.find((t) => t.key === resolved.tab);
  const title = resolved.tab
    ? `${resolved.destination.name}: ${tabMeta?.label ?? ""} — The Sunday Supplement`
    : `${resolved.destination.name} Guide — The Sunday Supplement`;
  return { title, description: editorialSummary(resolved.destination) };
}

function C1HubView({ d }: { d: Destination }) {
  const kids = rankDestinations(children(d));
  const chain = ancestry(d);
  const heroKey = destinationPhotoKey(d.slug);

  return (
    <C1Layout activeNav={d.slug === "italy" ? "italy" : undefined}>
      <article className="mx-auto max-w-5xl px-5 pt-8 pb-16 sm:px-8">
        <nav aria-label="Breadcrumb" className="c1-ui mb-6 flex flex-wrap items-center gap-2 text-sm text-[var(--c1-muted)]">
          <Link href="/concepts/1" className="inline-flex min-h-[44px] items-center hover:text-[var(--c1-ink)]">
            Home
          </Link>
          {chain.slice(0, -1).map((c) => (
            <span key={c.slug} className="inline-flex items-center gap-2">
              <span aria-hidden>/</span>
              <Link href={conceptGuidePath(1, c)} className="inline-flex min-h-[44px] items-center hover:text-[var(--c1-ink)]">
                {c.name}
              </Link>
            </span>
          ))}
          <span aria-hidden>/</span>
          <span className="font-medium text-[var(--c1-ink)]">{d.name}</span>
        </nav>

        <C1Photo photoKey={heroKey} aspect="aspect-[16/9]" width={1500} loadingMode="eager" />

        <header className="mt-10 max-w-3xl space-y-4">
          <h1 className="c1-serif text-4xl font-semibold text-[var(--c1-ink)] sm:text-5xl">{d.name}</h1>
          <p className="text-lg leading-relaxed text-[var(--c1-body)]">{editorialSummary(d)}</p>
          <ul className="space-y-2 pt-2 text-base leading-relaxed text-[var(--c1-muted)]">
            {editorialWhyGo(d).map((reason) => (
              <li key={reason}>— {reason}</li>
            ))}
          </ul>
          {d.advisory && (
            <p className="c1-ui pt-2 text-sm text-[var(--c1-muted)]">
              <strong className="text-[var(--c1-ink)]">US Advisory Level {d.advisory.level}:</strong>{" "}
              {d.advisory.summary}{" "}
              <a href={d.advisory.url} target="_blank" rel="noreferrer" className="text-[var(--c1-accent)] underline underline-offset-4">
                State Dept
              </a>
            </p>
          )}
        </header>

        {kids.length > 0 && (
          <section className="mt-16 border-t border-[var(--c1-rule)] pt-12">
            <h2 className="c1-serif text-3xl font-semibold text-[var(--c1-ink)]">Places to visit in {d.name}</h2>
            <div className="mt-10 space-y-12">
              {kids.map((place) => {
                const pKey = destinationPhotoKey(place.slug);
                const full = isFullGuide(place);
                return (
                  <article key={place.slug} className="grid gap-8 border-b border-[var(--c1-rule)] pb-12 md:grid-cols-12 md:items-center">
                    <div className="md:col-span-5">
                      <Link href={conceptGuidePath(1, place)} className="group block">
                        <div className="aspect-[16/10] w-full overflow-hidden bg-[var(--c1-surface)]">
                          <img
                            src={photoSrc(pKey, 800)}
                            alt={PHOTOS[pKey].alt}
                            loading="lazy"
                            className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.02]"
                          />
                        </div>
                      </Link>
                    </div>
                    <div className="space-y-3 md:col-span-7">
                      <h3 className="c1-serif text-2xl font-semibold text-[var(--c1-ink)] sm:text-3xl">
                        <Link href={conceptGuidePath(1, place)} className="hover:text-[var(--c1-accent)]">
                          {place.name}
                        </Link>
                      </h3>
                      <p className="text-base leading-relaxed text-[var(--c1-body)]">{editorialSummary(place)}</p>
                      <Link
                        href={conceptGuidePath(1, place)}
                        className="c1-ui inline-flex min-h-[44px] items-center text-sm font-medium text-[var(--c1-accent)] underline underline-offset-4"
                      >
                        {full ? `Read the ${place.name} guide →` : `Preview ${place.name} →`}
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        )}

        {d.slug === "italy" && (
          <section className="mt-14 max-w-3xl space-y-4">
            <h2 className="c1-serif text-2xl font-semibold text-[var(--c1-ink)]">Getting between cities by train</h2>
            <ul className="space-y-3 text-base leading-relaxed text-[var(--c1-body)]">
              <li><strong>Rome to Florence:</strong> 1h 30m direct high-speed train from Roma Termini.</li>
              <li><strong>Rome to Venice:</strong> 3h 45m direct rail — the classic north-south route needs no car.</li>
              <li><strong>Rome to the Amalfi Coast:</strong> Fast train to Naples or Salerno, then ferry or transfer.</li>
            </ul>
            <Link
              href={conceptComparePath(1, "rome", "london")}
              className="c1-ui inline-flex min-h-[44px] items-center text-sm font-medium text-[var(--c1-accent)] underline underline-offset-4"
            >
              Comparing Italy and the UK? Read Rome vs. London →
            </Link>
          </section>
        )}

        <div className="mt-16">
          <GuideChatInvite
            concept={1}
            slug={d.slug}
            name={d.name}
            variant="editorial"
            heading={`Want us to plan ${d.name} for you?`}
            description={`Tell us how many days you have — we'll suggest a relaxed route and can book trains, hotels, and timed tickets.`}
            ctaLabel={`Chat about ${d.name}`}
            starters={[
              `How should we split 7 days in ${d.name} without rushing?`,
              `Which ${d.name} city makes the best base for a first visit?`,
            ]}
          />
        </div>
      </article>
    </C1Layout>
  );
}

export default async function Concept1GuidePage({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}) {
  const { slug } = await params;
  const resolved = resolveRoute(slug);
  if (!resolved) notFound();

  const { destination: d, tab } = resolved;
  if (!isFullGuide(d)) return <C1HubView d={d} />;

  const chain = ancestry(d);
  const ratings = summarize(d);
  const intro = friendlyTabIntro(d, tab);
  const mid = midDailyTotal(d);
  const flight = jfkFlightLabel(d);
  const tabHeroPhoto =
    tab === "food"
      ? d.slug === "rome"
        ? "rome-food"
        : "london-street"
      : tab === "where-to-stay"
        ? d.slug === "rome"
          ? "rome-alley"
          : "london-street"
        : tab === "things-to-do"
          ? d.slug === "rome"
            ? "rome-colosseum"
            : "london-museum"
          : destinationPhotoKey(d.slug);

  return (
    <C1Layout activeNav={d.slug === "rome" ? "rome" : undefined}>
      <article className="mx-auto max-w-5xl px-5 pt-8 pb-16 sm:px-8">
        <nav aria-label="Breadcrumb" className="c1-ui mb-6 flex flex-wrap items-center gap-2 text-sm text-[var(--c1-muted)]">
          <Link href="/concepts/1" className="inline-flex min-h-[44px] items-center hover:text-[var(--c1-ink)]">
            Home
          </Link>
          {chain.slice(0, -1).map((c) => (
            <span key={c.slug} className="inline-flex items-center gap-2">
              <span aria-hidden>/</span>
              <Link href={conceptGuidePath(1, c)} className="inline-flex min-h-[44px] items-center hover:text-[var(--c1-ink)]">
                {c.name}
              </Link>
            </span>
          ))}
          <span aria-hidden>/</span>
          <span className="font-medium text-[var(--c1-ink)]">{d.name}</span>
        </nav>

        <C1Photo photoKey={tabHeroPhoto} aspect="aspect-[16/9]" width={1500} loadingMode="eager" />

        <header className="mt-10 max-w-3xl space-y-4">
          <h1 className="c1-serif text-4xl font-semibold leading-[1.1] text-[var(--c1-ink)] sm:text-5xl">
            {tab ? `${d.name}: ${TABS.find((t) => t.key === tab)?.label}` : d.name}
          </h1>
          <p className="text-lg leading-relaxed text-[var(--c1-body)]">{intro.answer}</p>
        </header>

        {/* Simple, scannable 4-fact summary line */}
        <dl className="c1-ui mt-8 grid grid-cols-2 gap-6 border-y border-[var(--c1-rule)] py-5 text-sm sm:grid-cols-4">
          <div>
            <dt className="text-[var(--c1-muted)]">Best months</dt>
            <dd className="mt-1 font-semibold text-[var(--c1-ink)]">{bestMonths(d)}</dd>
          </div>
          <div>
            <dt className="text-[var(--c1-muted)]">Days needed</dt>
            <dd className="mt-1 font-semibold text-[var(--c1-ink)]">{d.daysNeeded ?? "3 to 4"} days</dd>
          </div>
          <div>
            <dt className="text-[var(--c1-muted)]">Mid budget</dt>
            <dd className="mt-1 font-semibold text-[var(--c1-ink)]">
              {mid ? `${currencySym(d)}${mid} / day` : "—"}
            </dd>
          </div>
          <div>
            <dt className="text-[var(--c1-muted)]">Flight</dt>
            <dd className="mt-1 font-semibold text-[var(--c1-ink)]">{flight ?? "Direct from US"}</dd>
          </div>
        </dl>

        {/* Clear, large-tap horizontal tab navigation — one URL per tab */}
        <nav
          aria-label={`${d.name} guide sections`}
          className="no-scrollbar sticky top-0 z-20 -mx-5 mt-2 flex gap-2 overflow-x-auto border-b border-[var(--c1-rule)] bg-[var(--c1-bg)]/95 px-5 backdrop-blur-xs sm:mx-0 sm:px-0"
        >
          {TABS.map((t) => {
            const active = t.key === tab;
            return (
              <Link
                key={t.key || "overview"}
                href={conceptGuidePath(1, d, t.key)}
                aria-current={active ? "page" : undefined}
                className={`c1-ui inline-flex min-h-[48px] shrink-0 items-center border-b-2 px-3 text-sm font-medium transition ${
                  active
                    ? "border-[var(--c1-accent)] text-[var(--c1-accent)]"
                    : "border-transparent text-[var(--c1-muted)] hover:text-[var(--c1-ink)]"
                }`}
              >
                {t.label}
              </Link>
            );
          })}
        </nav>

        <div className="mt-12">
          <C1GuideTabBody tab={tab} d={d} ratings={ratings} />
        </div>

        {/* Single quiet chat invite at the end of the guide */}
        <div className="mt-20">
          <GuideChatInvite
            concept={1}
            slug={d.slug}
            name={d.name}
            variant="editorial"
            heading={`Want us to plan ${d.name} for you?`}
            description="Ask a quick question about neighborhoods or timing, or let our advisors handle your hotel and timed tickets."
            ctaLabel={`Chat about ${d.name}`}
            starters={friendlyChatStarters(d, tab)}
          />
        </div>
      </article>
    </C1Layout>
  );
}
