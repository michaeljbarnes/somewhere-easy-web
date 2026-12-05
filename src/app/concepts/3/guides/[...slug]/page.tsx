import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ancestry, bestMonths, children, getDestination, isFullGuide } from "@/lib/content";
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
    : `${resolved.destination.name} Guide — The Postcard & Friend`;
  return { title, description: editorialSummary(resolved.destination) };
}

function C3HubView({ d }: { d: Destination }) {
  const kids = rankDestinations(children(d));
  const chain = ancestry(d);
  const heroKey = destinationPhotoKey(d.slug);

  return (
    <C3Layout activeNav={d.slug === "italy" ? "italy" : undefined}>
      {/* Breadcrumb bar */}
      <div className="border-b border-[var(--c3-border)] bg-[var(--c3-surface)]">
        <nav
          aria-label="Breadcrumb"
          className="mx-auto flex max-w-5xl flex-wrap items-center gap-2 px-5 py-1 text-sm text-[var(--c3-muted)] sm:px-8"
        >
          <Link href="/concepts/3" className="inline-flex min-h-[44px] items-center hover:text-[var(--c3-accent)]">
            Home
          </Link>
          {chain.slice(0, -1).map((c) => (
            <span key={c.slug} className="inline-flex items-center gap-2">
              <span aria-hidden>/</span>
              <Link href={conceptGuidePath(3, c)} className="inline-flex min-h-[44px] items-center hover:text-[var(--c3-accent)]">
                {c.name}
              </Link>
            </span>
          ))}
          <span aria-hidden>/</span>
          <span className="font-medium text-[var(--c3-ink)]">{d.name}</span>
        </nav>
      </div>

      {/* Full-bleed country postcard hero */}
      <section className="relative min-h-[340px] w-full overflow-hidden bg-[var(--c3-dark)] sm:min-h-[420px]">
        <img
          src={photoSrc(heroKey, 1600)}
          alt={PHOTOS[heroKey].alt}
          loading="eager"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, rgba(20,20,19,0.2) 0%, rgba(20,20,19,0.5) 55%, rgba(20,20,19,0.82) 100%)",
          }}
        />
        <div className="relative z-10 mx-auto flex min-h-[340px] max-w-5xl flex-col justify-end px-5 py-10 text-white sm:min-h-[420px] sm:px-8 sm:py-14">
          <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">{d.name}</h1>
          <p className="mt-3 max-w-2xl text-lg leading-relaxed text-white/90">{editorialSummary(d)}</p>
        </div>
      </section>

      <article className="mx-auto max-w-5xl space-y-14 px-5 pt-12 sm:px-8">
        <section className="max-w-3xl space-y-4">
          <h2 className="text-2xl font-semibold tracking-tight text-[var(--c3-ink)]">Why go</h2>
          <ul className="space-y-3 text-base leading-relaxed text-[var(--c3-body)]">
            {editorialWhyGo(d).map((w) => (
              <li key={w} className="flex gap-3">
                <span className="mt-2.5 inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--c3-accent)]" />
                <span>{w}</span>
              </li>
            ))}
          </ul>
          {d.advisory && (
            <p className="pt-2 text-sm text-[var(--c3-muted)]">
              <strong className="font-medium text-[var(--c3-ink)]">US Advisory Level {d.advisory.level}:</strong>{" "}
              {d.advisory.summary}{" "}
              <a href={d.advisory.url} target="_blank" rel="noreferrer" className="text-[var(--c3-accent)] underline underline-offset-4">
                State Dept
              </a>
            </p>
          )}
        </section>

        {kids.length > 0 && (
          <section className="space-y-8">
            <h2 className="text-3xl font-semibold tracking-tight text-[var(--c3-ink)]">Places in {d.name}</h2>
            <div className="grid gap-10 md:grid-cols-2">
              {kids.map((place) => {
                const pKey = destinationPhotoKey(place.slug);
                const full = isFullGuide(place);
                return (
                  <article key={place.slug} className="space-y-3">
                    <Link href={conceptGuidePath(3, place)} className="group block">
                      <div className="aspect-[16/10] w-full overflow-hidden rounded-lg bg-[var(--c3-tint)]">
                        <img
                          src={photoSrc(pKey, 860)}
                          alt={PHOTOS[pKey].alt}
                          loading="lazy"
                          className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.02]"
                        />
                      </div>
                    </Link>
                    <h3 className="text-2xl font-semibold text-[var(--c3-ink)]">
                      <Link href={conceptGuidePath(3, place)} className="hover:text-[var(--c3-accent)]">
                        {place.name}
                      </Link>
                    </h3>
                    <p className="text-base leading-relaxed text-[var(--c3-body)]">{editorialSummary(place)}</p>
                    <Link
                      href={conceptGuidePath(3, place)}
                      className="inline-flex min-h-[44px] items-center text-base font-medium text-[var(--c3-accent)] underline underline-offset-4"
                    >
                      {full ? `Open ${place.name} guide →` : `Preview ${place.name} →`}
                    </Link>
                  </article>
                );
              })}
            </div>
          </section>
        )}

        {d.slug === "italy" && (
          <section className="max-w-3xl space-y-4 border-t border-[var(--c3-border)] pt-10">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--c3-ink)]">Getting around by train</h2>
            <ul className="space-y-2.5 text-base leading-relaxed text-[var(--c3-body)]">
              <li><strong className="font-semibold text-[var(--c3-ink)]">Rome to Florence:</strong> 1h 30m high-speed train city center to city center.</li>
              <li><strong className="font-semibold text-[var(--c3-ink)]">Florence to Venice:</strong> 2h 15m direct fast train.</li>
              <li><strong className="font-semibold text-[var(--c3-ink)]">Rome to the Amalfi Coast:</strong> Fast train to Naples or Salerno, then ferry or driver.</li>
            </ul>
            <Link
              href={conceptComparePath(3, "rome", "london")}
              className="inline-flex min-h-[44px] items-center text-base font-medium text-[var(--c3-accent)] underline underline-offset-4"
            >
              Read Rome vs. London →
            </Link>
          </section>
        )}

        <GuideChatInvite
          concept={3}
          slug={d.slug}
          name={d.name}
          variant="postcard"
          heading={`Want us to plan ${d.name}?`}
          description={`Tell us your dates and pace — we'll help map a clean route through ${d.name} and can book trains, hotels, and tickets.`}
          ctaLabel={`Chat about ${d.name}`}
          starters={[
            `How many days do I need for Rome and Florence?`,
            `Which ${d.name} destination fits an October trip?`,
          ]}
        />
      </article>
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
    <C3Layout activeNav={d.slug === "rome" ? "rome" : undefined}>
      {/* Breadcrumb bar */}
      <div className="border-b border-[var(--c3-border)] bg-[var(--c3-surface)]">
        <nav
          aria-label="Breadcrumb"
          className="mx-auto flex max-w-5xl flex-wrap items-center gap-2 px-5 py-1 text-sm text-[var(--c3-muted)] sm:px-8"
        >
          <Link href="/concepts/3" className="inline-flex min-h-[44px] items-center hover:text-[var(--c3-accent)]">
            Home
          </Link>
          {chain.slice(0, -1).map((c) => (
            <span key={c.slug} className="inline-flex items-center gap-2">
              <span aria-hidden>/</span>
              <Link href={conceptGuidePath(3, c)} className="inline-flex min-h-[44px] items-center hover:text-[var(--c3-accent)]">
                {c.name}
              </Link>
            </span>
          ))}
          <span aria-hidden>/</span>
          <span className="font-medium text-[var(--c3-ink)]">{d.name}</span>
        </nav>
      </div>

      {/* Full-bleed city postcard hero */}
      <section className="relative min-h-[340px] w-full overflow-hidden bg-[var(--c3-dark)] sm:min-h-[420px]">
        <img
          src={photoSrc(heroKey, 1600)}
          alt={PHOTOS[heroKey].alt}
          loading="eager"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, rgba(20,20,19,0.2) 0%, rgba(20,20,19,0.5) 55%, rgba(20,20,19,0.84) 100%)",
          }}
        />
        <div className="relative z-10 mx-auto flex min-h-[340px] max-w-5xl flex-col justify-end px-5 py-10 text-white sm:min-h-[420px] sm:px-8 sm:py-14">
          <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
            {tab ? `${d.name}: ${TABS.find((t) => t.key === tab)?.label}` : d.name}
          </h1>
          <p className="mt-3 max-w-2xl text-lg leading-relaxed text-white/90">{intro.answer}</p>
        </div>
      </section>

      {/* 4 essential facts */}
      <div className="border-b border-[var(--c3-border)] bg-[var(--c3-surface)]">
        <dl className="mx-auto grid max-w-5xl grid-cols-2 gap-5 px-5 py-5 sm:grid-cols-4 sm:px-8">
          <div>
            <dt className="text-xs font-medium uppercase tracking-wider text-[var(--c3-muted)]">Best time</dt>
            <dd className="mt-1 text-base font-semibold text-[var(--c3-ink)]">{bestMonths(d)}</dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-wider text-[var(--c3-muted)]">Days needed</dt>
            <dd className="mt-1 text-base font-semibold text-[var(--c3-ink)]">{d.daysNeeded ?? "3 to 4"} days</dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-wider text-[var(--c3-muted)]">Mid budget</dt>
            <dd className="mt-1 text-base font-semibold text-[var(--c3-ink)]">
              {mid ? `${currencySym(d)}${mid}/day` : "—"}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-wider text-[var(--c3-muted)]">Flight</dt>
            <dd className="mt-1 text-base font-semibold text-[var(--c3-ink)]">
              {flight ?? "Direct from US"}
            </dd>
          </div>
        </dl>
      </div>

      {/* Large-tap underline tab bar — one SEO URL per tab */}
      <nav
        aria-label={`${d.name} guide chapters`}
        className="sticky top-0 z-20 border-b border-[var(--c3-border)] bg-[var(--c3-surface)]/95 backdrop-blur"
      >
        <div className="no-scrollbar mx-auto flex max-w-5xl gap-1 overflow-x-auto px-5 sm:px-8">
          {TABS.map((t) => {
            const active = t.key === tab;
            return (
              <Link
                key={t.key || "overview"}
                href={conceptGuidePath(3, d, t.key)}
                aria-current={active ? "page" : undefined}
                className={`inline-flex min-h-[48px] shrink-0 items-center border-b-2 px-3.5 text-sm font-medium transition ${
                  active
                    ? "border-[var(--c3-accent)] text-[var(--c3-accent)]"
                    : "border-transparent text-[var(--c3-muted)] hover:text-[var(--c3-ink)]"
                }`}
              >
                {t.label}
              </Link>
            );
          })}
        </div>
      </nav>

      <article className="mx-auto max-w-5xl space-y-14 px-5 pt-12 sm:px-8">
        <C3GuideTabBody tab={tab} d={d} ratings={ratings} />

        <GuideChatInvite
          concept={3}
          slug={d.slug}
          name={d.name}
          variant="postcard"
          heading={`Want us to plan ${d.name}?`}
          description="Tell us when you're traveling — we'll help pick a neighborhood and take care of hotels and timed tickets whenever you're ready."
          ctaLabel={`Chat about ${d.name}`}
          starters={friendlyChatStarters(d, tab)}
        />
      </article>
    </C3Layout>
  );
}
