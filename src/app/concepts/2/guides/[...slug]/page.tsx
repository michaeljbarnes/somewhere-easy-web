import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ancestry,
  bestMonths,
  children,
  getDestination,
  isFullGuide,
} from "@/lib/content";
import { summarize } from "@/lib/ratings";
import { TABS, type Destination, type TabKey } from "@/lib/types";
import { C2Layout } from "@/components/concepts/c2/C2Layout";
import { C2ItalyRouteSketch, C2PhotoFrame, C2Stamp } from "@/components/concepts/c2/C2Illustration";
import { C2BookAheadBanner, C2GuideTabBody } from "@/components/concepts/c2/C2GuideTabs";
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
    : `${resolved.destination.name} Field Guide — Somewhere Easy`;
  return { title, description: editorialSummary(resolved.destination) };
}

function C2HubView({ d }: { d: Destination }) {
  const kids = rankDestinations(children(d));
  const chain = ancestry(d);

  return (
    <C2Layout activeNav={d.slug === "italy" ? "italy" : undefined}>
      <article className="mx-auto max-w-6xl space-y-10 px-4 pt-6 pb-12 sm:px-6">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="c2-mono flex flex-wrap items-center gap-2 text-xs text-[var(--c2-muted)]">
          <Link href="/concepts/2" className="hover:text-[var(--c2-forest)]">Guides</Link>
          {chain.slice(0, -1).map((c) => (
            <span key={c.slug} className="inline-flex items-center gap-2">
              <span aria-hidden>/</span>
              <Link href={conceptGuidePath(2, c)} className="hover:text-[var(--c2-forest)]">{c.name}</Link>
            </span>
          ))}
          <span aria-hidden>/</span>
          <span className="font-semibold text-[var(--c2-ink)]">{d.name}</span>
        </nav>

        {/* Story-led Wildsam hero */}
        <header className="grid gap-8 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-6">
            <C2Stamp label={`${d.level.replace("-", " ")} field book`} sub="Sample guide notes" />
            <h1 className="c2-display mt-4 text-5xl font-extrabold leading-none text-[var(--c2-ink)] sm:text-6xl">
              {d.name}
            </h1>
            <p className="mt-4 text-base leading-relaxed text-[var(--c2-muted)] sm:text-lg">
              {editorialSummary(d)}
            </p>
            <ul className="mt-5 space-y-2">
              {editorialWhyGo(d).map((w) => (
                <li key={w} className="flex items-start gap-2.5 text-sm text-[var(--c2-ink)]">
                  <span className="mt-1.5 inline-block h-2 w-2 shrink-0 rounded-full bg-[var(--c2-sun)]" />
                  <span>{w}</span>
                </li>
              ))}
            </ul>
            {d.advisory && (
              <p className="mt-5 rounded-xl bg-[var(--c2-sky)] px-4 py-3 text-xs text-[var(--c2-ink)]">
                <strong className="text-[var(--c2-sky-ink)]">US Advisory Level {d.advisory.level}:</strong>{" "}
                {d.advisory.summary}{" "}
                <a href={d.advisory.url} target="_blank" rel="noreferrer" className="font-semibold text-[var(--c2-forest)] underline">
                  State Dept
                </a>
              </p>
            )}
          </div>
          <div className="lg:col-span-6">
            <C2PhotoFrame
              photoKey={destinationPhotoKey(d.slug)}
              aspect="aspect-[4/3]"
              width={1100}
              loadingMode="eager"
              stampLabel={d.name}
            />
          </div>
        </header>

        {/* Hand-drawn rail route sketch on Italy hub */}
        {d.slug === "italy" && <C2ItalyRouteSketch />}

        {/* Curiosity cards for every destination inside the hub */}
        {kids.length > 0 && (
          <section className="space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <span className="c2-mono inline-block rounded-md bg-[var(--c2-forest-soft)] px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--c2-forest)]">
                  Stops in {d.name}
                </span>
                <h2 className="c2-display mt-2 text-3xl font-bold text-[var(--c2-ink)]">
                  Where to go in {d.name}
                </h2>
              </div>
              {d.slug === "italy" && (
                <Link
                  href={conceptComparePath(2, "rome", "london")}
                  className="text-sm font-semibold text-[var(--c2-forest)] hover:underline underline-offset-4"
                >
                  Compare Rome vs. London →
                </Link>
              )}
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              {kids.map((place, idx) => {
                const pKey = destinationPhotoKey(place.slug);
                const full = isFullGuide(place);
                const r = summarize(place);
                return (
                  <article
                    key={place.slug}
                    className="flex flex-col overflow-hidden rounded-3xl border border-[var(--c2-border)] bg-[var(--c2-surface)]"
                  >
                    <Link href={conceptGuidePath(2, place)} className="group block">
                      <div className="relative aspect-[16/10] w-full overflow-hidden">
                        <img
                          src={photoSrc(pKey, 820)}
                          alt={PHOTOS[pKey].alt}
                          loading="lazy"
                          className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                        />
                        <span className="c2-mono absolute top-3 left-3 rounded-full bg-[var(--c2-bg)]/95 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[var(--c2-forest)]">
                          Stop 0{idx + 1} · {full ? "Full guide" : "Preview"}
                        </span>
                        {r.overall && (
                          <span className="c2-mono absolute top-3 right-3 rounded-full bg-[var(--c2-forest)] px-2.5 py-1 text-[11px] font-semibold text-white">
                            {r.overall.toFixed(1)}/5
                          </span>
                        )}
                      </div>
                    </Link>
                    <div className="flex flex-1 flex-col p-6">
                      <h3 className="c2-display text-2xl font-bold text-[var(--c2-ink)]">
                        <Link href={conceptGuidePath(2, place)} className="hover:text-[var(--c2-forest)]">
                          {place.name}
                        </Link>
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-[var(--c2-muted)]">{editorialSummary(place)}</p>
                      <div className="mt-auto flex flex-wrap items-center gap-2 pt-5">
                        <Link
                          href={conceptGuidePath(2, place)}
                          className="rounded-full bg-[var(--c2-forest)] px-4 py-2 text-xs font-semibold text-white hover:opacity-90"
                        >
                          {full ? `Open ${place.name} guide →` : `Preview ${place.name} →`}
                        </Link>
                        {full && (
                          <Link
                            href={conceptGuidePath(2, place, "where-to-stay")}
                            className="rounded-full bg-[var(--c2-tint)] px-3.5 py-2 text-xs font-semibold text-[var(--c2-ink)] hover:bg-[var(--c2-forest-soft)]"
                          >
                            Where to stay
                          </Link>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        )}

        <GuideChatInvite
          concept={2}
          slug={d.slug}
          name={d.name}
          variant="field"
          eyebrow="Route & ticket help"
          heading={`Want help stringing ${d.name} together?`}
          description={`Tell us how many days you have — we'll map a relaxed train route through ${d.name} and can book hotels and timed tickets for you.`}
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
      <article className="mx-auto max-w-6xl space-y-8 px-4 pt-6 pb-12 sm:px-6">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="c2-mono flex flex-wrap items-center gap-2 text-xs text-[var(--c2-muted)]">
          <Link href="/concepts/2" className="hover:text-[var(--c2-forest)]">Guides</Link>
          {chain.slice(0, -1).map((c) => (
            <span key={c.slug} className="inline-flex items-center gap-2">
              <span aria-hidden>/</span>
              <Link href={conceptGuidePath(2, c)} className="hover:text-[var(--c2-forest)]">{c.name}</Link>
            </span>
          ))}
          <span aria-hidden>/</span>
          <span className="font-semibold text-[var(--c2-ink)]">{d.name}</span>
        </nav>

        {/* Warm Wildsam/Rick Steves Header + Postcard Photo */}
        <header className="grid gap-8 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-6">
            <C2Stamp
              label={tab ? `${d.name} · ${TABS.find((t) => t.key === tab)?.label}` : `${chain[chain.length - 2]?.name ?? "Europe"} Field Guide`}
              sub={`Rated ${ratings.overall?.toFixed(1) ?? "—"}/5 sample`}
            />
            <h1 className="c2-display mt-4 text-4xl font-extrabold leading-[1.05] text-[var(--c2-ink)] sm:text-6xl">
              {tab ? `${d.name}: ${TABS.find((t) => t.key === tab)?.label}` : d.name}
            </h1>
            <p className="mt-3 text-base leading-relaxed text-[var(--c2-muted)] sm:text-lg">{intro.answer}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Link
                href={conceptComparePath(2, d.slug, d.slug === "rome" ? "london" : "rome")}
                className="rounded-full border border-[var(--c2-border)] bg-[var(--c2-surface)] px-4 py-1.5 text-xs font-semibold text-[var(--c2-ink)] hover:border-[var(--c2-forest)] hover:text-[var(--c2-forest)]"
              >
                Compare {d.name} vs. {d.slug === "rome" ? "London" : "Rome"} →
              </Link>
            </div>
          </div>
          <div className="lg:col-span-6">
            <C2PhotoFrame
              photoKey={heroKey}
              aspect="aspect-[16/10]"
              width={1100}
              loadingMode="eager"
              stampLabel={PHOTOS[heroKey].location}
            />
          </div>
        </header>

        {/* Rick Steves-inspired friendly "At a Glance" orientation strip (zero ease scores) */}
        <section
          aria-label={`${d.name} at a glance`}
          className="grid grid-cols-2 gap-3 rounded-2xl border border-[var(--c2-border)] bg-[var(--c2-surface)] p-4 sm:grid-cols-4 sm:p-5"
        >
          <div className="rounded-xl bg-[var(--c2-bg)] p-3">
            <p className="c2-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--c2-forest)]">Best time</p>
            <p className="c2-display mt-1 text-base font-bold text-[var(--c2-ink)] sm:text-lg">{bestMonths(d)}</p>
          </div>
          <div className="rounded-xl bg-[var(--c2-bg)] p-3">
            <p className="c2-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--c2-forest)]">Days needed</p>
            <p className="c2-display mt-1 text-base font-bold text-[var(--c2-ink)] sm:text-lg">{d.daysNeeded ?? "3 to 4"} days</p>
          </div>
          <div className="rounded-xl bg-[var(--c2-bg)] p-3">
            <p className="c2-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--c2-forest)]">Mid budget</p>
            <p className="c2-display mt-1 text-base font-bold text-[var(--c2-ink)] sm:text-lg">
              {mid ? `${currencySym(d)}${mid}/day` : "—"}
            </p>
          </div>
          <div className="rounded-xl bg-[var(--c2-bg)] p-3">
            <p className="c2-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--c2-forest)]">Flight</p>
            <p className="c2-display mt-1 text-base font-bold text-[var(--c2-ink)] sm:text-lg">
              {flight ?? "Direct from US"}
            </p>
          </div>
        </section>

        {/* SEO Pill Tab Navigation — one URL per tab */}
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
                className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition ${
                  active
                    ? "bg-[var(--c2-forest)] text-white"
                    : "border border-[var(--c2-border)] bg-[var(--c2-surface)] text-[var(--c2-ink)] hover:border-[var(--c2-forest)]"
                }`}
              >
                {t.label}
              </Link>
            );
          })}
        </nav>

        {/* Main Guide Tab Content */}
        <C2GuideTabBody tab={tab} d={d} ratings={ratings} />

        {/* Book-ahead checklist on overview/things-to-do */}
        {(tab === "" || tab === "things-to-do") && <C2BookAheadBanner d={d} />}

        {/* Sunny, friendly Headspace/Hipcamp-inspired inline chat invitation */}
        <GuideChatInvite
          concept={2}
          slug={d.slug}
          name={d.name}
          variant="field"
          eyebrow={`Chat with us about ${d.name}`}
          heading={`Want us to plan ${d.name} and handle the tickets?`}
          description="Tell us when you're thinking of going and what you love — we'll help narrow neighborhoods and take care of hotels and timed reservations."
          ctaLabel={`Chat about ${d.name}`}
          starters={friendlyChatStarters(d, tab)}
        />
      </article>
    </C2Layout>
  );
}
