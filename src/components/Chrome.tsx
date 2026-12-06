import Link from "next/link";
import type { Destination, TabKey } from "@/lib/types";
import { TABS } from "@/lib/types";
import { ancestry, guidePath } from "@/lib/content";
import { SITE_URL } from "@/lib/site";
import { TabScroller } from "./TabScroller";
import { label, small, wordmark } from "./kit";

const frame = "mx-auto w-full max-w-[68rem] px-4 sm:px-8";
const navLink = "inline-flex min-h-11 items-center text-base leading-none font-semibold underline-offset-4 hover:underline";

export function SampleBanner() {
  return (
    <p className="bg-sun">
      <span className={`${frame} ${small} block py-2 text-ink`}>
        Preview: sample content, not fact checked<span className="max-sm:hidden">. Prices, hours and reviews are placeholders</span>.
      </span>
    </p>
  );
}

export function Header() {
  return (
    <header className="border-b-[1.5px] border-ink bg-land">
      <div className={`${frame} flex flex-wrap items-center justify-between gap-x-6`}>
        <Link href="/" className={`${wordmark} flex min-h-12 items-center text-[1.375rem] sm:text-[1.625rem]`}>
          Somewhere Easy
        </Link>
        <nav aria-label="Main">
          <ul className="flex flex-wrap gap-x-5 sm:gap-x-7">
            <li>
              <Link href="/guides" className={navLink}>
                Guides
              </Link>
            </li>
            <li>
              <Link href="/compare" className={navLink}>
                Compare
              </Link>
            </li>
            <li className="max-sm:hidden">
              <Link href="/best" className={navLink}>
                Best of
              </Link>
            </li>
            <li className="max-sm:hidden">
              <Link href="/signup" className={navLink}>
                Sign up
              </Link>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
}

const FOOT_LINKS = [
  ["/guides", "All guides"],
  ["/compare", "Compare places"],
  ["/best", "Best of"],
  ["/signup", "Sign up free"],
  ["/credits", "Photo and map credits"],
] as const;

export function Footer() {
  return (
    <footer className="mt-20 border-t-[1.5px] border-ink bg-land">
      <div className={`${frame} grid gap-8 py-10 sm:grid-cols-[1fr_auto] sm:gap-16`}>
        <div className="max-w-[36rem] space-y-3 text-base leading-relaxed text-soft">
          <p className={`${wordmark} text-[1.375rem] text-ink`}>Somewhere Easy</p>
          <p>Get somewhere, easily. We take the hassle out of planning and booking a trip. Check official sources for entry rules before you fly.</p>
          <p>Some trips are sold by Riva, our sister travel agency. When a Riva advisor is quoted, we say so.</p>
          <p className={small}>Maps: Natural Earth, and © OpenStreetMap contributors for the rivers. Photos: Wikimedia Commons, credited beside each one.</p>
        </div>
        <nav aria-label="Footer">
          <ul>
            {FOOT_LINKS.map(([href, text]) => (
              <li key={href}>
                <Link href={href} className={navLink}>
                  {text}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </footer>
  );
}

const crumb = "inline-flex min-h-11 min-w-11 items-center hover:text-ink hover:underline";

interface Crumb {
  name: string;
  href: string;
}

/** On a phone the trail is one link back up a level; on a wider screen it is the whole trail. */
function CrumbList({ links, here }: { links: Crumb[]; here: string }) {
  const up = links[links.length - 1];
  return (
    <ol className="flex flex-wrap items-center gap-x-2">
      {links.map((x) => (
        <li key={x.href} className={`flex items-center gap-x-2 ${x === up ? "" : "max-sm:hidden"}`}>
          <span aria-hidden className={x === up ? "sm:hidden" : "hidden"}>
            ‹
          </span>
          <Link href={x.href} className={crumb}>
            {x.name}
          </Link>
          <span aria-hidden className="max-sm:hidden">
            ›
          </span>
        </li>
      ))}
      <li className="max-sm:hidden">
        <span aria-current="page" className="font-bold text-ink">
          {here}
        </span>
      </li>
    </ol>
  );
}

/** Where you are in the guides. The structured data always carries the whole trail. */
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
  const trail: Crumb[] = [{ name: "Guides", href: "/guides" }, ...chain.map((x) => ({ name: x.name, href: guidePath(x) }))];
  return (
    <nav aria-label="Breadcrumb" className={`${label} text-soft`}>
      <CrumbList links={tabLabel ? trail : trail.slice(0, -1)} here={tabLabel ?? d.name} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </nav>
  );
}

/** The same trail for pages outside the guide tree. */
export function Trail({ links, here }: { links: Crumb[]; here: string }) {
  return (
    <nav aria-label="Breadcrumb" className={`${label} text-soft`}>
      <CrumbList links={links} here={here} />
    </nav>
  );
}

/** The guide's tabs. They sit in the same place on every page of a guide and stay in reach as you scroll. */
export function TabNav({ d, active }: { d: Destination; active: TabKey }) {
  return (
    <nav data-tabnav aria-label={`${d.name} guide sections`} className="sticky top-0 z-20 -mx-4 border-y-[1.5px] border-ink bg-land sm:mx-0 sm:border-x-[1.5px]">
      <TabScroller />
      <ul className="no-scrollbar flex overflow-x-auto">
        {TABS.map((t) => {
          const on = t.key === active;
          return (
            <li key={t.key} className="shrink-0">
              <Link
                href={guidePath(d, t.key)}
                aria-current={on ? "page" : undefined}
                className={`flex min-h-12 items-center px-3.5 text-base leading-none font-semibold whitespace-nowrap ${on ? "bg-ink text-land" : "hover:bg-sun"}`}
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
