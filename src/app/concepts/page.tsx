import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Three Design Directions | Somewhere Easy",
  description:
    "Three fundamentally different design concepts for Somewhere Easy: The Dispatch, The Trip Brief, and The Atlas Folio.",
};

const CONCEPTS = [
  {
    id: 1,
    number: "01",
    name: "The Dispatch",
    subtitle: "Editorial Almanac & Annotated Margin Planner",
    accentVar: "var(--gal-c1-accent)",
    surfaceVar: "var(--gal-c1-surface)",
    thesis:
      "Planning feels effortless when every page leads with the clear answer first — and a calm planner sits quietly in the margin ready to build the itinerary and handle booking details.",
    plannerModel: "Persistent right-margin reading desk on desktop; inline verdict prompt + bottom reading bar on mobile.",
    links: [
      { label: "Home", href: "/concepts/1" },
      { label: "Italy hub", href: "/concepts/1/guides/europe/italy" },
      { label: "Rome Overview", href: "/concepts/1/guides/europe/italy/rome" },
      { label: "Rome When to go", href: "/concepts/1/guides/europe/italy/rome/when-to-go" },
      { label: "Rome Stay", href: "/concepts/1/guides/europe/italy/rome/where-to-stay" },
      { label: "Rome Costs", href: "/concepts/1/guides/europe/italy/rome/costs" },
      { label: "Rome vs London", href: "/concepts/1/compare/rome-vs-london" },
      { label: "Sign-up Folio", href: "/concepts/1/signup" },
    ],
  },
  {
    id: 2,
    number: "02",
    name: "The Trip Brief",
    subtitle: "Adaptive Planning Workspace & Shared Trip Brief",
    accentVar: "var(--gal-c2-accent)",
    surfaceVar: "var(--gal-c2-surface)",
    thesis:
      "Tell us once who is traveling, when, and where you fly from — every guide trims down to what fits your trip, collects your pins into a live brief, and hands the whole plan to the planner.",
    plannerModel: "Live Trip Profile + pinned neighborhoods/sights carried automatically into a brief-backed slide-over planner.",
    links: [
      { label: "Home", href: "/concepts/2" },
      { label: "Italy hub", href: "/concepts/2/guides/europe/italy" },
      { label: "Rome Overview", href: "/concepts/2/guides/europe/italy/rome" },
      { label: "Rome When to go", href: "/concepts/2/guides/europe/italy/rome/when-to-go" },
      { label: "Rome Stay", href: "/concepts/2/guides/europe/italy/rome/where-to-stay" },
      { label: "Rome Things to do", href: "/concepts/2/guides/europe/italy/rome/things-to-do" },
      { label: "Rome Costs", href: "/concepts/2/guides/europe/italy/rome/costs" },
      { label: "Rome vs London", href: "/concepts/2/compare/rome-vs-london" },
      { label: "Sign-up Brief", href: "/concepts/2/signup" },
    ],
  },
  {
    id: 3,
    number: "03",
    name: "The Atlas Folio",
    subtitle: "Spatial Wayfinding & Five-Decision Journey",
    accentVar: "var(--gal-c3-accent)",
    surfaceVar: "var(--gal-c3-surface)",
    thesis:
      "Getting somewhere easily means collapsing twenty open tabs into five concrete decisions — when, where to stay, what to book early, what it costs, and which city wins — with a concierge bar ready to assemble the plan.",
    plannerModel: "Direct command-style concierge input dock + full-focus folio modal tied to custom cartographic visuals.",
    links: [
      { label: "Home", href: "/concepts/3" },
      { label: "Italy hub", href: "/concepts/3/guides/europe/italy" },
      { label: "Rome Overview", href: "/concepts/3/guides/europe/italy/rome" },
      { label: "Rome When to go", href: "/concepts/3/guides/europe/italy/rome/when-to-go" },
      { label: "Rome Stay (Map)", href: "/concepts/3/guides/europe/italy/rome/where-to-stay" },
      { label: "Rome Things to do", href: "/concepts/3/guides/europe/italy/rome/things-to-do" },
      { label: "Rome vs London", href: "/concepts/3/compare/rome-vs-london" },
      { label: "Sign-up Folio", href: "/concepts/3/signup" },
    ],
  },
];

export default function ConceptsIndexPage() {
  return (
    <div className="concepts-gallery px-4 py-10 sm:px-6">
      <div className="mx-auto max-w-6xl space-y-10">
        <header className="flex flex-wrap items-end justify-between gap-4 border-b border-black/15 pb-6">
          <div className="max-w-2xl space-y-2">
            <div className="text-xs font-medium uppercase tracking-widest text-black/55">
              Somewhere Easy · Redesign Exploration
            </div>
            <h1 className="text-4xl leading-tight sm:text-5xl">Three fundamentally different design directions</h1>
            <p className="text-sm leading-relaxed text-black/70 sm:text-base">
              Each direction uses the exact same sample data, SEO tab URLs, and planner chat backend — built around a
              distinct theory of how travelers orient, decide, compare, and move into chat and sign-up.
            </p>
          </div>
          <Link
            href="/"
            className="rounded-full border border-black/20 bg-white px-4 py-2 text-xs font-medium text-black hover:border-black"
          >
            View live site →
          </Link>
        </header>

        <div className="grid gap-6 lg:grid-cols-3">
          {CONCEPTS.map((c) => (
            <article
              key={c.id}
              className="flex flex-col justify-between rounded-2xl border border-black/10 p-6 shadow-xs"
              style={{ backgroundColor: c.surfaceVar }}
            >
              <div className="space-y-4">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-mono text-xs font-semibold" style={{ color: c.accentVar }}>
                    CONCEPT {c.number}
                  </span>
                  <Link
                    href={`/concepts/${c.id}`}
                    className="rounded-full px-3.5 py-1.5 text-xs font-semibold text-white"
                    style={{ backgroundColor: c.accentVar }}
                  >
                    Open /concepts/{c.id} →
                  </Link>
                </div>

                <div>
                  <h2 className="text-3xl font-normal leading-tight">{c.name}</h2>
                  <p className="mt-1 text-xs font-medium text-black/60">{c.subtitle}</p>
                </div>

                <p className="text-sm leading-relaxed text-black/85">&ldquo;{c.thesis}&rdquo;</p>

                <div className="rounded-xl bg-black/[0.04] p-3 text-xs leading-relaxed text-black/75">
                  <strong className="text-black">Planner &amp; flow:</strong> {c.plannerModel}
                </div>
              </div>

              <div className="mt-5 border-t border-black/10 pt-4">
                <div className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-black/50">
                  Direct pages
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {c.links.map((l) => (
                    <Link
                      key={l.href}
                      href={l.href}
                      className="rounded-full border border-black/15 bg-white px-2.5 py-1 text-xs text-black/80 hover:border-black hover:text-black"
                    >
                      {l.label}
                    </Link>
                  ))}
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
