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
import { C3Layout } from "@/components/concepts/c3/C3Layout";
import { C3GuideTabBody } from "@/components/concepts/c3/C3GuideTabs";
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
    ? `${resolved.destination.name}: ${tabMeta?.label ?? ""} — The Postcard & Friend`
    : `${resolved.destination.name} Insider Guide — Somewhere Easy`;
  return { title, description: editorialSummary(resolved.destination) };
}

function C3HubView({ d }: { d: Destination }) {
  const kids = rankDestinations(children(d));
  const chain = ancestry(d);
  const heroKey = destinationPhotoKey(d.slug);

  return (
    <C3Layout activeNav={d.slug === "italy" ? "italy" : undefined} darkHeader="dark">
      {/* Cinematic full-bleed country hero */}
      <section className="relative overflow-hidden bg-[var(--c3-dark)] text-white">
        <div className="relative min-h-[420px] w-full sm:min-h-[480px]">
          <img
            src={photoSrc(heroKey, 1600)}
            alt={PHOTOS[heroKey].alt}
            loading="eager"
            className="absolute inset-0 h-full w-full object-cover opacity-75"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[var(--c3-dark)] via-[var(--c3-dark)]/40 to-[var(--c3-dark)]/20" />
          <div className="relative mx-auto flex min-h-[420px] max-w-6xl flex-col justify-end px-4 py-10 sm:min-h-[480px] sm:px-6 sm:py-14">
            <nav aria-label="Breadcrumb" className="mb-4 flex flex-wrap items-center gap-2 text-xs text-white/75">
              <Link href="/concepts/3" className="hover:text-white">Guides</Link>
              {chain.slice(0, -1).map((c) => (
                <span key={c.slug} className="inline-flex items-center gap-2">
                  <span aria-hidden>/</span>
                  <Link href={conceptGuidePath(3, c)} className="hover:text-white">{c.name}</Link>
                </span>
              ))}
              <span aria-hidden>/</span>
              <span className="text-white">{d.name}</span>
            </nav>
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-white/75">
              Destination Hub · {d.level.replace("-", " ")}
            </p>
            <h1 className="mt-2 text-5xl font-bold tracking-tight text-white sm:text-7xl">{d.name}</h1>
            <p className="mt-3 max-w-2xl text-base leading-relaxed text-white/85 sm:text-lg">
              {editorialSummary(d)}
            </p>
            <p className="mt-5 text-[11px] text-white/55">
              {PHOTOS[heroKey].location} · Photo by {PHOTOS[heroKey].author} on Unsplash
            </p>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl space-y-14 px-4 py-12 sm:px-6">
        {/* Fora-style Curator's Note */}
        <section className="grid gap-8 border-b border-[var(--c3-border)] pb-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--c3-accent)]">
              Curator&apos;s Note
            </span>
            <p className="c3-quote mt-3 text-xl leading-relaxed text-[var(--c3-ink)] sm:text-2xl">
              “{editorialWhyGo(d)[0]}”
            </p>
            <ul className="mt-5 space-y-2.5 text-sm leading-relaxed text-[var(--c3-ink)]">
              {editorialWhyGo(d).slice(1).map((w) => (
                <li key={w}>• {w}</li>
              ))}
            </ul>
          </div>
          {d.advisory && (
            <aside className="border-l-2 border-[var(--c3-accent)] bg-[var(--c3-tint)] p-5 lg:col-span-5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--c3-accent)]">
                Before you go · US Advisory Level {d.advisory.level}
              </p>
              <p className="mt-2 text-sm leading-relaxed text-[var(--c3-ink)]">{d.advisory.summary}</p>
              <a
                href={d.advisory.url}
                target="_blank"
                rel="noreferrer"
                className="mt-3 inline-block text-xs font-semibold text-[var(--c3-accent)] underline underline-offset-4"
              >
                US State Department →
              </a>
            </aside>
          )}
        </section>

        {/* Stops across the hub */}
        {kids.length > 0 && (
          <section>
            <div className="mb-8 flex flex-wrap items-end justify-between gap-3 border-b border-[var(--c3-border)] pb-3">
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--c3-accent)]">
                  Where to go in {d.name}
                </span>
                <h2 className="mt-1 text-3xl font-bold tracking-tight text-[var(--c3-ink)]">
                  The places we send friends first
                </h2>
              </div>
              {d.slug === "italy" && (
                <Link
                  href={conceptComparePath(3, "rome", "london")}
                  className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--c3-accent)] hover:underline underline-offset-4"
                >
                  Rome vs. London →
                </Link>
              )}
            </div>

            <div className="grid gap-8 md:grid-cols-2">
              {kids.map((place, idx) => {
                const pKey = destinationPhotoKey(place.slug);
                const full = isFullGuide(place);
                const r = summarize(place);
                return (
                  <article key={place.slug} className="group flex flex-col border-b border-[var(--c3-border)] pb-6">
                    <Link href={conceptGuidePath(3, place)} className="block">
                      <div className="relative aspect-[16/10] w-full overflow-hidden bg-[var(--c3-dark)]">
                        <img
                          src={photoSrc(pKey, 900)}
                          alt={PHOTOS[pKey].alt}
                          loading="lazy"
                          className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.03]"
                        />
                        <span className="absolute top-3 left-3 bg-[var(--c3-dark)]/85 px-2.5 py-0.5 text-[11px] font-semibold text-white">
                          0{idx + 1} · {full ? "Full guide" : "Overview"}
                        </span>
                      </div>
                    </Link>
                    <div className="mt-4 flex items-baseline justify-between gap-2">
                      <h3 className="text-2xl font-bold text-[var(--c3-ink)]">
                        <Link href={conceptGuidePath(3, place)} className="hover:text-[var(--c3-accent)]">
                          {place.name}
                        </Link>
                      </h3>
                      {r.overall && <span className="text-xs font-semibold text-[var(--c3-muted)]">{r.overall.toFixed(1)}/5 sample</span>}
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-[var(--c3-muted)]">{editorialSummary(place)}</p>
                    <div className="mt-4 flex flex-wrap gap-3 text-xs font-semibold uppercase tracking-[0.14em]">
                      <Link href={conceptGuidePath(3, place)} className="text-[var(--c3-accent)] hover:underline underline-offset-4">
                        {full ? `Open ${place.name} guide →` : `Read preview →`}
                      </Link>
                      {full && (
                        <>
                          <Link href={conceptGuidePath(3, place, "where-to-stay")} className="text-[var(--c3-ink)] hover:text-[var(--c3-accent)]">
                            Stay
                          </Link>
                          <Link href={conceptGuidePath(3, place, "things-to-do")} className="text-[var(--c3-ink)] hover:text-[var(--c3-accent)]">
                            Do
                          </Link>
                        </>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        )}

        <GuideChatInvite
          concept={3}
          slug={d.slug}
          name={d.name}
          variant="postcard"
          eyebrow={`Quiet trip planning · ${d.name}`}
          heading={`Want help stitching ${d.name} into one seamless trip?`}
          description={`Tell us how many nights you have — we'll match cities and hotels and handle train & timed-entry tickets.`}
          ctaLabel={`Chat about ${d.name}`}
          starters={[
            `How many days do I need in Rome vs. Florence?`,
            `Build a 9-day ${d.name} route by train`,
          ]}
        />
      </div>
    </C3Layout>
  );
}

export default async function Concept3GuidePage({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}) {
  const { slug } = await params;
  const resolved = resolveRoute(slug);
  if (!resolved) notFound();

  const { destination: d, tab } = resolved;
  if (!isFullGuide(d)) return <C3HubView d={d} />;

  const chain = ancestry(d);
  const ratings = summarize(d);
  const intro = friendlyTabIntro(d, tab);
  const mid = midDailyTotal(d);
  const flight = jfkFlightLabel(d);
  const heroKey =
    tab === "where-to-stay"
      ? d.slug === "rome"
        ? "rome-trastevere"
        : "london-street"
      : tab === "food"
        ? d.slug === "rome"
          ? "rome-food"
          : "london-street"
        : tab === "things-to-do"
          ? d.slug === "rome"
            ? "rome-colosseum"
            : "london-museum"
          : destinationPhotoKey(d.slug);

  return (
    <C3Layout activeNav={d.slug === "rome" ? "rome" : undefined} darkHeader="dark">
      {/* Cinematic full-bleed city guide hero */}
      <section className="relative overflow-hidden bg-[var(--c3-dark)] text-white">
        <div className="relative min-h-[380px] w-full sm:min-h-[440px]">
          <img
            src={photoSrc(heroKey, 1600)}
            alt={PHOTOS[heroKey].alt}
            loading="eager"
            className="absolute inset-0 h-full w-full object-cover opacity-70"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[var(--c3-dark)] via-[var(--c3-dark)]/45 to-[var(--c3-dark)]/20" />
          <div className="relative mx-auto flex min-h-[380px] max-w-6xl flex-col justify-end px-4 py-10 sm:min-h-[440px] sm:px-6 sm:py-12">
            <nav aria-label="Breadcrumb" className="mb-3 flex flex-wrap items-center gap-2 text-xs text-white/75">
              <Link href="/concepts/3" className="hover:text-white">Guides</Link>
              {chain.slice(0, -1).map((c) => (
                <span key={c.slug} className="inline-flex items-center gap-2">
                  <span aria-hidden>/</span>
                  <Link href={conceptGuidePath(3, c)} className="hover:text-white">{c.name}</Link>
                </span>
              ))}
              <span aria-hidden>/</span>
              <span className="text-white">{d.name}</span>
            </nav>

            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-white/75">
              {tab ? `${d.name} · ${TABS.find((t) => t.key === tab)?.label}` : `The Insider Guide · ${chain[chain.length - 2]?.name ?? "Europe"}`}
            </p>
            <h1 className="mt-2 text-4xl font-bold leading-[1.04] tracking-tight text-white sm:text-6xl">
              {tab ? `${d.name}: ${TABS.find((t) => t.key === tab)?.label}` : `Your insider guide to ${d.name}`}
            </h1>
            <p className="mt-3 max-w-2xl text-base leading-relaxed text-white/85 sm:text-lg">{intro.answer}</p>

            {/* Minimal photographic key-facts strip (zero ease scores) */}
            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-white/15 pt-4 text-xs text-white/80">
              <span><strong className="text-white">Best time:</strong> {bestMonths(d)}</span>
              <span><strong className="text-white">Stay:</strong> {d.daysNeeded ?? "3 to 4"} days</span>
              {mid && <span><strong className="text-white">Mid budget:</strong> ~{currencySym(d)}{mid}/day</span>}
              {flight && <span><strong className="text-white">Flight:</strong> {flight}</span>}
              <Link
                href={conceptComparePath(3, d.slug, d.slug === "rome" ? "london" : "rome")}
                className="underline underline-offset-4 hover:text-white"
              >
                Compare vs. {d.slug === "rome" ? "London" : "Rome"} →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Clean Gallery SEO Tab Bar (one URL per tab) */}
      <div className="border-b border-[var(--c3-border)] bg-[var(--c3-surface)]">
        <nav
          aria-label={`${d.name} guide chapters`}
          className="no-scrollbar mx-auto flex max-w-6xl gap-1 overflow-x-auto px-4 sm:px-6"
        >
          {TABS.map((t) => {
            const active = t.key === tab;
            return (
              <Link
                key={t.key || "overview"}
                href={conceptGuidePath(3, d, t.key)}
                aria-current={active ? "page" : undefined}
                className={`shrink-0 border-b-2 px-3.5 py-3.5 text-xs font-semibold uppercase tracking-[0.14em] transition ${
                  active
                    ? "border-[var(--c3-accent)] text-[var(--c3-ink)]"
                    : "border-transparent text-[var(--c3-muted)] hover:text-[var(--c3-ink)]"
                }`}
              >
                {t.label}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Main Guide Content */}
      <article className="mx-auto max-w-6xl space-y-14 px-4 py-12 sm:px-6">
        <C3GuideTabBody tab={tab} d={d} ratings={ratings} />

        {/* Quiet Fora/Black Tomato advisor offer */}
        <GuideChatInvite
          concept={3}
          slug={d.slug}
          name={d.name}
          variant="postcard"
          eyebrow={`Chat with us about ${d.name}`}
          heading={`Want us to plan ${d.name} and lock in the tickets?`}
          description="Top museums and great boutique hotels book out weeks ahead. Tell us your dates and style — we'll handle the reservations so you just land and enjoy."
          ctaLabel={`Chat about ${d.name}`}
          starters={friendlyChatStarters(d, tab)}
        />
      </article>
    </C3Layout>
  );
}
