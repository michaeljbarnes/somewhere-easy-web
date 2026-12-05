import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ancestry, bestMonths, children, getDestination, isFullGuide } from "@/lib/content";
import { summarize } from "@/lib/ratings";
import { TABS, type Destination, type TabKey } from "@/lib/types";
import { C2Layout } from "@/components/concepts/c2/C2Layout";
import { C2PhotoFrame } from "@/components/concepts/c2/C2Illustration";
import { C2GuideTabBody } from "@/components/concepts/c2/C2GuideTabs";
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
    ? `${resolved.destination.name}: ${tabMeta?.label ?? ""} — The Field Guide`
    : `${resolved.destination.name} Guide — The Field Guide`;
  return { title, description: editorialSummary(resolved.destination) };
}

function C2HubView({ d }: { d: Destination }) {
  const kids = rankDestinations(children(d));
  const chain = ancestry(d);

  return (
    <C2Layout activeNav={d.slug === "italy" ? "italy" : undefined}>
      <article className="mx-auto max-w-5xl space-y-14 px-5 pt-8 pb-16 sm:px-8">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-sm text-[var(--c2-muted)]">
          <Link href="/concepts/2" className="inline-flex min-h-[44px] items-center hover:text-[var(--c2-forest)]">
            Home
          </Link>
          {chain.slice(0, -1).map((c) => (
            <span key={c.slug} className="inline-flex items-center gap-2">
              <span aria-hidden>/</span>
              <Link href={conceptGuidePath(2, c)} className="inline-flex min-h-[44px] items-center hover:text-[var(--c2-forest)]">
                {c.name}
              </Link>
            </span>
          ))}
          <span aria-hidden>/</span>
          <span className="font-semibold text-[var(--c2-ink)]">{d.name}</span>
        </nav>

        <header className="grid gap-10 lg:grid-cols-12 lg:items-center">
          <div className="space-y-4 lg:col-span-6">
            <h1 className="c2-display text-4xl font-bold text-[var(--c2-ink)] sm:text-5xl">{d.name}</h1>
            <p className="text-lg leading-relaxed text-[var(--c2-body)]">{editorialSummary(d)}</p>
            <ul className="space-y-2.5 pt-1 text-base text-[var(--c2-body)]">
              {editorialWhyGo(d).map((w) => (
                <li key={w} className="flex gap-3">
                  <span className="mt-2 inline-block h-2 w-2 shrink-0 rounded-full bg-[var(--c2-forest)]" />
                  <span>{w}</span>
                </li>
              ))}
            </ul>
            {d.advisory && (
              <p className="pt-2 text-sm text-[var(--c2-muted)]">
                <strong className="text-[var(--c2-ink)]">US Advisory Level {d.advisory.level}:</strong>{" "}
                {d.advisory.summary}{" "}
                <a href={d.advisory.url} target="_blank" rel="noreferrer" className="font-semibold text-[var(--c2-forest)] underline underline-offset-4">
                  State Dept
                </a>
              </p>
            )}
          </div>
          <div className="lg:col-span-6">
            <C2PhotoFrame photoKey={destinationPhotoKey(d.slug)} aspect="aspect-[4/3]" width={1100} loadingMode="eager" />
          </div>
        </header>

        {kids.length > 0 && (
          <section className="space-y-8">
            <h2 className="c2-display text-3xl font-bold text-[var(--c2-ink)]">Where to go in {d.name}</h2>
            <div className="grid gap-8 md:grid-cols-2">
              {kids.map((place) => {
                const pKey = destinationPhotoKey(place.slug);
                const full = isFullGuide(place);
                return (
                  <article key={place.slug} className="overflow-hidden rounded-3xl bg-[var(--c2-surface)]">
                    <Link href={conceptGuidePath(2, place)} className="group block">
                      <div className="aspect-[16/10] w-full overflow-hidden">
                        <img
                          src={photoSrc(pKey, 820)}
                          alt={PHOTOS[pKey].alt}
                          loading="lazy"
                          className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.02]"
                        />
                      </div>
                    </Link>
                    <div className="space-y-3 p-6">
                      <h3 className="c2-display text-2xl font-bold text-[var(--c2-ink)]">
                        <Link href={conceptGuidePath(2, place)} className="hover:text-[var(--c2-forest)]">
                          {place.name}
                        </Link>
                      </h3>
                      <p className="text-base leading-relaxed text-[var(--c2-body)]">{editorialSummary(place)}</p>
                      <Link
                        href={conceptGuidePath(2, place)}
                        className="inline-flex min-h-[44px] items-center text-base font-semibold text-[var(--c2-forest)] underline underline-offset-4"
                      >
                        {full ? `Open ${place.name} guide →` : `Preview ${place.name} →`}
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        )}

        {d.slug === "italy" && (
          <section className="max-w-3xl space-y-4 rounded-3xl bg-[var(--c2-surface)] p-6 sm:p-8">
            <h2 className="c2-display text-2xl font-bold text-[var(--c2-ink)]">Connecting cities by train</h2>
            <ul className="space-y-3 text-base leading-relaxed text-[var(--c2-body)]">
              <li><strong>Rome to Florence:</strong> 1h 30m fast train — no car needed.</li>
              <li><strong>Florence to Venice:</strong> 2h 15m fast train linking the classic three-city route.</li>
              <li><strong>Rome to the Amalfi Coast:</strong> Fast train to Naples or Salerno, then coastal ferry or transfer.</li>
            </ul>
            <Link
              href={conceptComparePath(2, "rome", "london")}
              className="inline-flex min-h-[44px] items-center text-base font-semibold text-[var(--c2-forest)] underline underline-offset-4"
            >
              Read Rome vs. London →
            </Link>
          </section>
        )}

        <GuideChatInvite
          concept={2}
          slug={d.slug}
          name={d.name}
          variant="field"
          heading={`Want help planning ${d.name}?`}
          description={`Tell us how many days you have — we'll map a relaxed route through ${d.name} and can book trains, hotels, and timed tickets.`}
          ctaLabel={`Chat about ${d.name}`}
          starters={[
            `How should we split a week in ${d.name}?`,
            `Which ${d.name} stop pairs best with Rome?`,
          ]}
        />
      </article>
    </C2Layout>
  );
}

export default async function Concept2GuidePage({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}) {
  const { slug } = await params;
  const resolved = resolveRoute(slug);
  if (!resolved) notFound();

  const { destination: d, tab } = resolved;
  if (!isFullGuide(d)) return <C2HubView d={d} />;

  const chain = ancestry(d);
  const ratings = summarize(d);
  const intro = friendlyTabIntro(d, tab);
  const mid = midDailyTotal(d);
  const flight = jfkFlightLabel(d);
  const heroKey =
    tab === "where-to-stay"
      ? d.slug === "rome"
        ? "rome-alley"
        : "london-street"
      : tab === "food"
        ? d.slug === "rome"
          ? "rome-pasta"
          : "london-street"
        : tab === "things-to-do"
          ? d.slug === "rome"
            ? "rome-colosseum"
            : "london-museum"
          : destinationPhotoKey(d.slug);

  return (
    <C2Layout activeNav={d.slug === "rome" ? "rome" : undefined}>
      <article className="mx-auto max-w-5xl space-y-10 px-5 pt-8 pb-16 sm:px-8">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-sm text-[var(--c2-muted)]">
          <Link href="/concepts/2" className="inline-flex min-h-[44px] items-center hover:text-[var(--c2-forest)]">
            Home
          </Link>
          {chain.slice(0, -1).map((c) => (
            <span key={c.slug} className="inline-flex items-center gap-2">
              <span aria-hidden>/</span>
              <Link href={conceptGuidePath(2, c)} className="inline-flex min-h-[44px] items-center hover:text-[var(--c2-forest)]">
                {c.name}
              </Link>
            </span>
          ))}
          <span aria-hidden>/</span>
          <span className="font-semibold text-[var(--c2-ink)]">{d.name}</span>
        </nav>

        <header className="grid gap-10 lg:grid-cols-12 lg:items-center">
          <div className="space-y-4 lg:col-span-6">
            <h1 className="c2-display text-4xl font-bold leading-[1.08] text-[var(--c2-ink)] sm:text-5xl">
              {tab ? `${d.name}: ${TABS.find((t) => t.key === tab)?.label}` : d.name}
            </h1>
            <p className="text-lg leading-relaxed text-[var(--c2-body)]">{intro.answer}</p>
          </div>
          <div className="lg:col-span-6">
            <C2PhotoFrame photoKey={heroKey} aspect="aspect-[16/10]" width={1100} loadingMode="eager" />
          </div>
        </header>

        {/* Rick Steves-style clean 4-fact "At a glance" bar */}
        <dl
          aria-label={`${d.name} at a glance`}
          className="grid grid-cols-2 gap-4 rounded-3xl bg-[var(--c2-surface)] p-5 sm:grid-cols-4 sm:p-6"
        >
          <div>
            <dt className="text-sm text-[var(--c2-muted)]">Best time</dt>
            <dd className="c2-display mt-1 text-lg font-bold text-[var(--c2-ink)]">{bestMonths(d)}</dd>
          </div>
          <div>
            <dt className="text-sm text-[var(--c2-muted)]">Days needed</dt>
            <dd className="c2-display mt-1 text-lg font-bold text-[var(--c2-ink)]">{d.daysNeeded ?? "3 to 4"} days</dd>
          </div>
          <div>
            <dt className="text-sm text-[var(--c2-muted)]">Mid budget</dt>
            <dd className="c2-display mt-1 text-lg font-bold text-[var(--c2-ink)]">
              {mid ? `${currencySym(d)}${mid}/day` : "—"}
            </dd>
          </div>
          <div>
            <dt className="text-sm text-[var(--c2-muted)]">Flight</dt>
            <dd className="c2-display mt-1 text-lg font-bold text-[var(--c2-ink)]">
              {flight ?? "Direct from US"}
            </dd>
          </div>
        </dl>

        {/* Large-tap pill tab bar — one SEO URL per tab */}
        <nav
          aria-label={`${d.name} guide chapters`}
          className="no-scrollbar flex gap-2 overflow-x-auto pb-1"
        >
          {TABS.map((t) => {
            const active = t.key === tab;
            return (
              <Link
                key={t.key || "overview"}
                href={conceptGuidePath(2, d, t.key)}
                aria-current={active ? "page" : undefined}
                className={`inline-flex min-h-[44px] shrink-0 items-center rounded-full px-4 text-sm font-semibold transition ${
                  active
                    ? "bg-[var(--c2-forest)] text-white"
                    : "bg-[var(--c2-surface)] text-[var(--c2-ink)] hover:bg-[var(--c2-tint)]"
                }`}
              >
                {t.label}
              </Link>
            );
          })}
        </nav>

        <C2GuideTabBody tab={tab} d={d} ratings={ratings} />

        <GuideChatInvite
          concept={2}
          slug={d.slug}
          name={d.name}
          variant="field"
          heading={`Want us to plan ${d.name} for you?`}
          description="Tell us when you're thinking of going — we'll help pick neighborhoods and take care of hotels and timed reservations."
          ctaLabel={`Chat about ${d.name}`}
          starters={friendlyChatStarters(d, tab)}
        />
      </article>
    </C2Layout>
  );
}
