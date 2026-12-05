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
import { C1Layout } from "@/components/concepts/c1/C1Layout";
import { C1Photo } from "@/components/concepts/c1/C1Photo";
import { C1BookAheadSidebarList, C1GuideTabBody } from "@/components/concepts/c1/C1GuideTabs";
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
    : `${resolved.destination.name} Travel Guide — The Sunday Supplement`;
  return { title, description: editorialSummary(resolved.destination) };
}

function C1HubView({ d }: { d: Destination }) {
  const kids = rankDestinations(children(d));
  const chain = ancestry(d);
  const heroKey = destinationPhotoKey(d.slug);

  return (
    <C1Layout activeNav={d.slug === "italy" ? "italy" : undefined}>
      <article className="mx-auto max-w-6xl px-4 pt-8 pb-12 sm:px-6">
        <nav aria-label="Breadcrumb" className="c1-ui mb-5 flex flex-wrap items-center gap-2 text-[11px] uppercase tracking-[0.14em] text-[var(--c1-muted)]">
          <Link href="/concepts/1" className="hover:text-[var(--c1-ink)]">Guides</Link>
          {chain.slice(0, -1).map((c) => (
            <span key={c.slug} className="inline-flex items-center gap-2">
              <span aria-hidden>/</span>
              <Link href={conceptGuidePath(1, c)} className="hover:text-[var(--c1-ink)]">{c.name}</Link>
            </span>
          ))}
          <span aria-hidden>/</span>
          <span className="text-[var(--c1-ink)]">{d.name}</span>
        </nav>

        <C1Photo photoKey={heroKey} aspect="aspect-[16/9] sm:aspect-[21/9]" width={1500} loadingMode="eager" />

        <header className="mt-8 grid gap-6 border-t border-[var(--c1-rule-strong)] pt-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="c1-ui text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--c1-accent)]">
              Destination Hub · {d.level.replace("-", " ")}
            </p>
            <h1 className="c1-display mt-2 text-5xl font-semibold leading-none text-[var(--c1-ink)] sm:text-6xl">
              {d.name}
            </h1>
          </div>
          <div className="lg:col-span-5">
            <p className="c1-serif text-base leading-relaxed text-[var(--c1-body)]">{editorialSummary(d)}</p>
            {d.advisory && (
              <p className="c1-ui mt-4 border-l-2 border-[var(--c1-accent)] pl-3 text-xs text-[var(--c1-muted)]">
                <strong className="text-[var(--c1-ink)]">US Travel Advisory Level {d.advisory.level}:</strong>{" "}
                {d.advisory.summary}{" "}
                <a href={d.advisory.url} target="_blank" rel="noreferrer" className="text-[var(--c1-accent)] underline underline-offset-2">
                  State Dept
                </a>
              </p>
            )}
          </div>
        </header>

        <section className="mt-12 grid gap-8 border-t border-[var(--c1-rule)] pt-8 md:grid-cols-3">
          {editorialWhyGo(d).map((reason, idx) => (
            <div key={reason}>
              <span className="c1-ui text-[11px] font-semibold tracking-[0.14em] text-[var(--c1-accent)]">
                0{idx + 1}
              </span>
              <p className="c1-serif mt-2 text-base leading-relaxed text-[var(--c1-body)]">{reason}</p>
            </div>
          ))}
        </section>

        {kids.length > 0 && (
          <section className="mt-14">
            <div className="mb-8 flex flex-wrap items-baseline justify-between gap-3 border-t border-[var(--c1-rule-strong)] pt-4">
              <div>
                <p className="c1-ui text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--c1-accent)]">
                  Where to go
                </p>
                <h2 className="c1-display mt-1 text-3xl font-semibold text-[var(--c1-ink)] sm:text-4xl">
                  Places to visit in {d.name}
                </h2>
              </div>
              {d.slug === "italy" && (
                <Link
                  href={conceptComparePath(1, "rome", "london")}
                  className="c1-ui text-xs font-medium uppercase tracking-[0.12em] text-[var(--c1-accent)] hover:underline underline-offset-4"
                >
                  Compare Rome vs. London →
                </Link>
              )}
            </div>

            <div className="divide-y divide-[var(--c1-rule)] border-b border-[var(--c1-rule)]">
              {kids.map((place, idx) => {
                const pKey = destinationPhotoKey(place.slug);
                const full = isFullGuide(place);
                const r = summarize(place);
                return (
                  <article key={place.slug} className="grid gap-6 py-8 md:grid-cols-12 md:items-center">
                    <div className="md:col-span-5">
                      <Link href={conceptGuidePath(1, place)} className="group block overflow-hidden bg-[var(--c1-surface)]">
                        <div className="aspect-[16/10] w-full overflow-hidden">
                          <img
                            src={photoSrc(pKey, 800)}
                            alt={PHOTOS[pKey].alt}
                            loading="lazy"
                            className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                          />
                        </div>
                      </Link>
                    </div>
                    <div className="md:col-span-7">
                      <p className="c1-ui text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--c1-muted)]">
                        <span className="text-[var(--c1-accent)]">No. {String(idx + 1).padStart(2, "0")}</span>
                        {" · "}
                        {full ? "Complete 10-part guide" : "Destination overview"}
                        {r.overall ? ` · Rated ${r.overall.toFixed(1)}/5` : ""}
                      </p>
                      <h3 className="c1-display mt-1.5 text-3xl font-semibold text-[var(--c1-ink)] sm:text-4xl">
                        <Link href={conceptGuidePath(1, place)} className="hover:text-[var(--c1-accent)]">
                          {place.name}
                        </Link>
                      </h3>
                      <p className="c1-serif mt-2 text-base leading-relaxed text-[var(--c1-body)]">
                        {editorialSummary(place)}
                      </p>
                      <ul className="c1-ui mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-[var(--c1-muted)]">
                        {editorialWhyGo(place).slice(0, 2).map((w) => (
                          <li key={w}>· {w}</li>
                        ))}
                      </ul>
                      <div className="c1-ui mt-5 flex flex-wrap items-center gap-4 text-xs font-medium">
                        <Link
                          href={conceptGuidePath(1, place)}
                          className="text-[var(--c1-accent)] underline underline-offset-4"
                        >
                          {full ? `Read the ${place.name} guide →` : `Preview ${place.name} →`}
                        </Link>
                        {full && (
                          <>
                            <Link href={conceptGuidePath(1, place, "when-to-go")} className="text-[var(--c1-muted)] hover:text-[var(--c1-ink)]">
                              When to go
                            </Link>
                            <Link href={conceptGuidePath(1, place, "where-to-stay")} className="text-[var(--c1-muted)] hover:text-[var(--c1-ink)]">
                              Where to stay
                            </Link>
                          </>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        )}

        {d.slug === "italy" && (
          <section className="mt-14 border-t border-[var(--c1-rule-strong)] pt-6">
            <p className="c1-ui text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--c1-accent)]">
              Rome and beyond
            </p>
            <h2 className="c1-display mt-1 text-3xl font-semibold text-[var(--c1-ink)]">
              How first-timers connect Italy by train
            </h2>
            <div className="mt-6 grid gap-6 sm:grid-cols-3">
              <div className="border-t border-[var(--c1-rule)] pt-4">
                <p className="c1-ui text-xs font-semibold text-[var(--c1-accent)]">1h 30m high-speed rail</p>
                <h3 className="c1-display mt-1 text-2xl font-semibold text-[var(--c1-ink)]">Rome ↔ Florence</h3>
                <p className="c1-serif mt-1.5 text-sm text-[var(--c1-muted)]">
                  Frequent direct trains from Roma Termini to Santa Maria Novella — works as an overnight pairing or full day trip.
                </p>
              </div>
              <div className="border-t border-[var(--c1-rule)] pt-4">
                <p className="c1-ui text-xs font-semibold text-[var(--c1-accent)]">3h 45m high-speed rail</p>
                <h3 className="c1-display mt-1 text-2xl font-semibold text-[var(--c1-ink)]">Rome ↔ Venice</h3>
                <p className="c1-serif mt-1.5 text-sm text-[var(--c1-muted)]">
                  The classic north-to-south arc pairs Venice, Florence, and Rome without ever touching a rental car.
                </p>
              </div>
              <div className="border-t border-[var(--c1-rule)] pt-4">
                <p className="c1-ui text-xs font-semibold text-[var(--c1-accent)]">Train + coastal ferry</p>
                <h3 className="c1-display mt-1 text-2xl font-semibold text-[var(--c1-ink)]">Rome ↔ Amalfi Coast</h3>
                <p className="c1-serif mt-1.5 text-sm text-[var(--c1-muted)]">
                  Take the fast train to Naples or Salerno, then finish by private transfer or ferry to Positano.
                </p>
              </div>
            </div>
          </section>
        )}

        <div className="mt-14 max-w-3xl">
          <GuideChatInvite
            concept={1}
            slug={d.slug}
            name={d.name}
            variant="editorial"
            eyebrow="Route & booking help"
            heading={`Planning a route through ${d.name}?`}
            description={`Tell us how many days you have and when you're flying — we'll suggest how to pair ${d.name}'s highlights and can handle hotel and train bookings for you.`}
            ctaLabel={`Chat with us about ${d.name}`}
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
      ? "rome-food"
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
      <article className="mx-auto max-w-6xl px-4 pt-8 pb-12 sm:px-6">
        <nav aria-label="Breadcrumb" className="c1-ui mb-5 flex flex-wrap items-center gap-2 text-[11px] uppercase tracking-[0.14em] text-[var(--c1-muted)]">
          <Link href="/concepts/1" className="hover:text-[var(--c1-ink)]">Guides</Link>
          {chain.slice(0, -1).map((c) => (
            <span key={c.slug} className="inline-flex items-center gap-2">
              <span aria-hidden>/</span>
              <Link href={conceptGuidePath(1, c)} className="hover:text-[var(--c1-ink)]">{c.name}</Link>
            </span>
          ))}
          <span aria-hidden>/</span>
          <span className="text-[var(--c1-ink)]">{d.name}</span>
        </nav>

        <C1Photo photoKey={tabHeroPhoto} aspect="aspect-[16/9] sm:aspect-[21/9]" width={1500} loadingMode="eager" />

        <header className="mt-8 border-t border-[var(--c1-rule-strong)] pt-6">
          <p className="c1-ui text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--c1-accent)]">
            {tab ? `${d.name} Guide · ${TABS.find((t) => t.key === tab)?.label}` : `Complete City Guide · ${chain[chain.length - 2]?.name ?? "Europe"}`}
          </p>
          <h1 className="c1-display mt-2 text-5xl font-semibold leading-[1.03] text-[var(--c1-ink)] sm:text-6xl">
            {tab ? `${d.name}: ${TABS.find((t) => t.key === tab)?.label}` : d.name}
          </h1>
          <p className="c1-serif mt-4 max-w-3xl text-lg leading-relaxed text-[var(--c1-body)] sm:text-xl">
            {intro.answer}
          </p>
        </header>

        <nav
          aria-label={`${d.name} guide sections`}
          className="no-scrollbar sticky top-0 z-20 -mx-4 mt-8 flex gap-6 overflow-x-auto border-y border-[var(--c1-rule)] bg-[var(--c1-bg)]/95 px-4 backdrop-blur-xs sm:mx-0 sm:px-0"
        >
          {TABS.map((t) => {
            const active = t.key === tab;
            return (
              <Link
                key={t.key || "overview"}
                href={conceptGuidePath(1, d, t.key)}
                aria-current={active ? "page" : undefined}
                className={`c1-ui shrink-0 border-b-2 py-3.5 text-xs font-medium tracking-[0.06em] transition ${
                  active
                    ? "border-[var(--c1-accent)] text-[var(--c1-ink)]"
                    : "border-transparent text-[var(--c1-muted)] hover:text-[var(--c1-ink)]"
                }`}
              >
                {t.label}
              </Link>
            );
          })}
        </nav>

        <div className="mt-10 grid gap-12 lg:grid-cols-12">
          <div className="min-w-0 lg:col-span-8">
            <C1GuideTabBody tab={tab} d={d} ratings={ratings} />

            <div className="mt-14 lg:hidden">
              <GuideChatInvite
                concept={1}
                slug={d.slug}
                name={d.name}
                variant="editorial"
                eyebrow="Need a hand?"
                heading={`Want us to plan ${d.name} for you?`}
                description="Ask anything about neighborhoods, dates, or what to book ahead — or let Riva handle your hotel and timed tickets."
                ctaLabel={`Chat with us about ${d.name}`}
                starters={friendlyChatStarters(d, tab)}
              />
            </div>
          </div>

          <aside className="min-w-0 lg:col-span-4">
            <div className="space-y-7 lg:sticky lg:top-20">
              <div className="border-t-2 border-[var(--c1-rule-strong)] pt-4">
                <p className="c1-ui text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--c1-muted)]">
                  {d.name} at a glance
                </p>
                <dl className="mt-4 divide-y divide-[var(--c1-rule)]">
                  <div className="flex items-baseline justify-between gap-3 py-2.5">
                    <dt className="c1-ui text-xs text-[var(--c1-muted)]">Best months</dt>
                    <dd className="c1-ui text-xs font-semibold text-[var(--c1-ink)]">{bestMonths(d)}</dd>
                  </div>
                  <div className="flex items-baseline justify-between gap-3 py-2.5">
                    <dt className="c1-ui text-xs text-[var(--c1-muted)]">Suggested stay</dt>
                    <dd className="c1-ui text-xs font-semibold text-[var(--c1-ink)]">{d.daysNeeded ?? "3 to 4"} days</dd>
                  </div>
                  <div className="flex items-baseline justify-between gap-3 py-2.5">
                    <dt className="c1-ui text-xs text-[var(--c1-muted)]">Mid daily budget</dt>
                    <dd className="c1-ui text-xs font-semibold text-[var(--c1-ink)]">
                      {mid ? `${currencySym(d)}${mid} / person` : "—"}
                    </dd>
                  </div>
                  {flight && (
                    <div className="flex items-baseline justify-between gap-3 py-2.5">
                      <dt className="c1-ui text-xs text-[var(--c1-muted)]">Flight time</dt>
                      <dd className="c1-ui text-xs font-semibold text-[var(--c1-ink)]">{flight}</dd>
                    </div>
                  )}
                  <div className="flex items-baseline justify-between gap-3 py-2.5">
                    <dt className="c1-ui text-xs text-[var(--c1-muted)]">Sample rating</dt>
                    <dd className="c1-ui text-xs font-semibold text-[var(--c1-accent)]">
                      {ratings.overall?.toFixed(1) ?? "—"}/5
                    </dd>
                  </div>
                </dl>
              </div>

              <C1BookAheadSidebarList d={d} />

              <div className="hidden lg:block">
                <GuideChatInvite
                  concept={1}
                  slug={d.slug}
                  name={d.name}
                  variant="editorial"
                  compact
                  eyebrow="Friendly planning help"
                  heading={`Want us to plan ${d.name} for you?`}
                  description="Skip the spreadsheet. Ask a quick question or let our advisors handle hotels and timed tickets."
                  ctaLabel={`Chat about ${d.name}`}
                  starters={friendlyChatStarters(d, tab)}
                />
              </div>
            </div>
          </aside>
        </div>
      </article>
    </C1Layout>
  );
}
