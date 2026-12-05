import Link from "next/link";
import type { Destination, TabKey } from "@/lib/types";
import { TABS } from "@/lib/types";
import { ancestry, guidePath } from "@/lib/content";
import { SITE_URL } from "@/lib/site";
import { TabScroller } from "./TabScroller";

export function Header() {
  return (
    <header className="border-b border-line bg-paper/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-3 sm:gap-4">
        <Link href="/" className="font-serif text-base font-semibold whitespace-nowrap min-[360px]:text-lg text-ink no-underline sm:text-xl">
          Somewhere Easy
        </Link>
        <nav className="flex items-center gap-2.5 text-sm whitespace-nowrap sm:gap-5">
          <Link href="/guides" className="text-ink hover:text-sea">
            Guides
          </Link>
          <Link href="/compare" className="hidden text-ink hover:text-sea min-[360px]:inline">
            Compare
          </Link>
          <Link href="/best" className="hidden text-ink hover:text-sea sm:inline">
            Best of
          </Link>
          <Link href="/signup" className="rounded-full bg-sea px-2.5 py-1.5 font-medium sm:px-3 text-white hover:opacity-90">
            Sign up<span className="hidden sm:inline"> free</span>
          </Link>
        </nav>
      </div>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="mt-16 border-t border-line">
      <div className="mx-auto max-w-6xl space-y-2 px-4 py-8 text-sm text-muted">
        <p>Somewhere Easy guides are written to help you plan calmly. Check official sources for entry rules before you fly.</p>
        <p>
          Some trips are sold by Riva, our sister travel agency. When a Riva advisor is quoted, we say so.
        </p>
      </div>
    </footer>
  );
}

export function SampleBanner() {
  return (
    <div className="bg-sun-soft text-center text-sm text-ink">
      <div className="mx-auto max-w-6xl px-4 py-2">
        Preview build: all guide content, prices and reviews are samples and have not been fact checked.
      </div>
    </div>
  );
}

export function Breadcrumbs({ d, tabLabel }: { d: Destination; tabLabel?: string }) {
  const chain = ancestry(d);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Guides", item: `${SITE_URL}/guides` },
      ...chain.map((x, i) => ({
        "@type": "ListItem",
        position: i + 2,
        name: x.name,
        item: `${SITE_URL}${guidePath(x)}`,
      })),
    ],
  };
  return (
    <nav aria-label="Breadcrumb" className="text-sm text-muted">
      <ol className="flex flex-wrap items-center gap-1">
        <li>
          <Link href="/guides" className="hover:text-sea">
            Guides
          </Link>
        </li>
        {chain.map((x, i) => (
          <li key={x.slug} className="flex items-center gap-1">
            <span aria-hidden>/</span>
            {i === chain.length - 1 && !tabLabel ? (
              <span aria-current="page" className="text-ink">
                {x.name}
              </span>
            ) : (
              <Link href={guidePath(x)} className="hover:text-sea">
                {x.name}
              </Link>
            )}
          </li>
        ))}
        {tabLabel && (
          <li className="flex items-center gap-1">
            <span aria-hidden>/</span>
            <span aria-current="page" className="text-ink">
              {tabLabel}
            </span>
          </li>
        )}
      </ol>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </nav>
  );
}

export function TabNav({ d, active }: { d: Destination; active: TabKey }) {
  return (
    <nav
      data-tabnav
      aria-label={`${d.name} guide sections`}
      className="sticky top-0 z-10 -mx-4 border-b border-line bg-paper/95 px-4 backdrop-blur [mask-image:linear-gradient(to_right,black_90%,transparent)] sm:[mask-image:none]"
    >
      <TabScroller />
      <ul className="no-scrollbar flex gap-1 overflow-x-auto">
        {TABS.map((t) => {
          const on = t.key === active;
          return (
            <li key={t.key} className="shrink-0">
              <Link
                href={guidePath(d, t.key)}
                aria-current={on ? "page" : undefined}
                className={`block border-b-2 px-3 py-3 text-sm whitespace-nowrap ${
                  on ? "border-sea font-semibold text-ink" : "border-transparent text-muted hover:text-ink"
                }`}
              >
                {t.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export function RankBadge({ rank, label, href }: { rank: number; label: string; href: string }) {
  return (
    <Link
      href={href}
      className="inline-flex items-center gap-1.5 rounded-full bg-sun-soft px-3 py-1 text-sm font-medium text-ink no-underline hover:bg-sun/20"
    >
      <span className="font-serif text-base font-semibold text-sun">#{rank}</span>
      <span>{label}</span>
    </Link>
  );
}

export function Section({ title, children, id }: { title: string; children: React.ReactNode; id?: string }) {
  return (
    <section id={id} className="space-y-3">
      <h2 className="text-2xl">{title}</h2>
      {children}
    </section>
  );
}

export function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`rounded-xl border border-line bg-card p-4 ${className}`}>{children}</div>;
}

export function Pill({ children, tone = "sea" }: { children: React.ReactNode; tone?: "sea" | "sun" | "alert" | "plain" }) {
  const cls = {
    sea: "bg-sea-soft text-sea",
    sun: "bg-sun-soft text-ink",
    alert: "bg-alert-soft text-alert",
    plain: "bg-paper text-muted border border-line",
  }[tone];
  return <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${cls}`}>{children}</span>;
}
