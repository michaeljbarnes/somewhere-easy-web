import type { Metadata } from "next";
import Link from "next/link";
import { PHOTOS, photoSrc } from "@/components/concepts/photos";

export const metadata: Metadata = {
  title: "Three Guide Website Directions (v2) — Somewhere Easy",
  description:
    "Three distinct editorial destination-guide directions for Somewhere Easy: The Sunday Supplement, The Field Guide, and The Postcard & Friend.",
};

const DIRECTIONS = [
  {
    id: 1,
    num: "01",
    name: "The Sunday Supplement",
    subtitle: "Crisp Print Travel Magazine",
    photoKey: "rome-hero" as const,
    accent: "#1D3C6E",
    canvas: "#FFFFFF",
    ink: "#111111",
    thesis:
      "A great destination guide reads like Sunday morning's best travel magazine — crisp typography, generous margins, calm photography, and a quiet helper waiting in the sidebar.",
    references: "Condé Nast Traveler · AFAR · Cereal · Monocle · SUITCASE · Celebrity Cruises",
    chatModel: "Quiet right-rail invitation on desktop & refined inline strip on mobile.",
    links: [
      { label: "Home", href: "/concepts/1" },
      { label: "Italy hub", href: "/concepts/1/guides/europe/italy" },
      { label: "Rome Overview", href: "/concepts/1/guides/europe/italy/rome" },
      { label: "When to go", href: "/concepts/1/guides/europe/italy/rome/when-to-go" },
      { label: "Where to stay", href: "/concepts/1/guides/europe/italy/rome/where-to-stay" },
      { label: "Things to do", href: "/concepts/1/guides/europe/italy/rome/things-to-do" },
      { label: "Food & drink", href: "/concepts/1/guides/europe/italy/rome/food" },
      { label: "Rome vs. London", href: "/concepts/1/compare/rome-vs-london" },
      { label: "Sign in", href: "/concepts/1/signup" },
    ],
  },
  {
    id: 2,
    num: "02",
    name: "The Field Guide",
    subtitle: "Warm, Curious & Lightly Illustrated",
    photoKey: "italy-hero" as const,
    accent: "#1E5B45",
    canvas: "#FAF6EE",
    ink: "#182620",
    thesis:
      "A destination guide delights when it feels like a friend's dog-eared field book — sunlit photography, hand-drawn map stamps, curiosity picks, and sunny reassurance that we'll handle the bookings.",
    references: "Wildsam · Atlas Obscura · Hipcamp · Headspace · Rick Steves (structure)",
    chatModel: "Sunny marigold inline friend-card with one-tap starters and warm rounded chat sheet.",
    links: [
      { label: "Home", href: "/concepts/2" },
      { label: "Italy hub (map)", href: "/concepts/2/guides/europe/italy" },
      { label: "Rome Overview", href: "/concepts/2/guides/europe/italy/rome" },
      { label: "When to go", href: "/concepts/2/guides/europe/italy/rome/when-to-go" },
      { label: "Where to stay", href: "/concepts/2/guides/europe/italy/rome/where-to-stay" },
      { label: "Things to do", href: "/concepts/2/guides/europe/italy/rome/things-to-do" },
      { label: "Food & drink", href: "/concepts/2/guides/europe/italy/rome/food" },
      { label: "Rome vs. London", href: "/concepts/2/compare/rome-vs-london" },
      { label: "Sign in", href: "/concepts/2/signup" },
    ],
  },
  {
    id: 3,
    num: "03",
    name: "The Postcard & Friend",
    subtitle: "Photo-Led Immersion Meets Opinionated Insider",
    photoKey: "rome-trastevere" as const,
    accent: "#9E2A2B",
    canvas: "#FAFAFA",
    ink: "#141413",
    thesis:
      "Let full-bleed place photography set the mood and an honest friend who just got back deliver the Curator's Note — keeping trip booking as a quiet, zero-pressure invitation.",
    references: "Black Tomato · Mr & Mrs Smith · Fora Travel · Indagare · Kinfolk · The Infatuation",
    chatModel: "Quiet obsidian & crimson advisor band separated cleanly from editorial content.",
    links: [
      { label: "Home", href: "/concepts/3" },
      { label: "Italy hub", href: "/concepts/3/guides/europe/italy" },
      { label: "Rome Overview", href: "/concepts/3/guides/europe/italy/rome" },
      { label: "When to go", href: "/concepts/3/guides/europe/italy/rome/when-to-go" },
      { label: "Where to stay", href: "/concepts/3/guides/europe/italy/rome/where-to-stay" },
      { label: "Things to do", href: "/concepts/3/guides/europe/italy/rome/things-to-do" },
      { label: "Food & drink", href: "/concepts/3/guides/europe/italy/rome/food" },
      { label: "Rome vs. London", href: "/concepts/3/compare/rome-vs-london" },
      { label: "Sign in", href: "/concepts/3/signup" },
    ],
  },
];

export default function ConceptsIndexPage() {
  return (
    <div className="concepts-gallery px-4 py-10 sm:px-6 sm:py-14">
      <div className="mx-auto max-w-6xl space-y-10">
        <header className="flex flex-wrap items-end justify-between gap-4 border-b border-black/15 pb-6">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-black/55">
              Somewhere Easy · Content Guide Directions (v2)
            </p>
            <h1 className="text-3xl font-bold tracking-tight text-black sm:text-5xl">
              Three editorial directions for the destination guides site
            </h1>
            <p className="text-sm leading-relaxed text-black/70 sm:text-base">
              Built strictly for the public destination guides readers find on Google — warm, photo-rich, scannable on a
              phone, with chat as a light, friendly invitation rather than an app workspace. Zero &ldquo;ease&rdquo; scores.
            </p>
          </div>
          <Link
            href="/"
            className="rounded-full border border-black/20 bg-white px-4 py-2 text-xs font-semibold text-black hover:border-black"
          >
            View live site →
          </Link>
        </header>

        <div className="grid gap-7 lg:grid-cols-3">
          {DIRECTIONS.map((d) => (
            <article
              key={d.id}
              className="flex flex-col overflow-hidden rounded-2xl border border-black/10 shadow-xs"
              style={{ backgroundColor: d.canvas, color: d.ink }}
            >
              <Link href={`/concepts/${d.id}`} className="group block">
                <div className="relative aspect-[16/10] w-full overflow-hidden">
                  <img
                    src={photoSrc(d.photoKey, 800)}
                    alt={PHOTOS[d.photoKey].alt}
                    loading="eager"
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                  />
                  <span
                    className="absolute top-3 left-3 rounded-full px-3 py-1 text-[11px] font-semibold text-white"
                    style={{ backgroundColor: d.accent }}
                  >
                    Direction {d.num}
                  </span>
                </div>
              </Link>

              <div className="flex flex-1 flex-col p-6">
                <h2 className="text-2xl font-bold tracking-tight">{d.name}</h2>
                <p className="mt-0.5 text-xs font-medium opacity-65">{d.subtitle}</p>
                <p className="mt-3 text-sm leading-relaxed opacity-90">&ldquo;{d.thesis}&rdquo;</p>

                <div className="mt-4 space-y-2 border-t border-black/10 pt-3 text-xs opacity-80">
                  <p>
                    <strong className="opacity-100">References:</strong> {d.references}
                  </p>
                  <p>
                    <strong className="opacity-100">Chat invitation:</strong> {d.chatModel}
                  </p>
                </div>

                <div className="mt-auto pt-5">
                  <Link
                    href={`/concepts/${d.id}`}
                    className="mb-4 block w-full rounded-full py-2.5 text-center text-xs font-semibold text-white transition hover:opacity-90"
                    style={{ backgroundColor: d.accent }}
                  >
                    Open /concepts/{d.id} →
                  </Link>
                  <div className="flex flex-wrap gap-1.5">
                    {d.links.map((l) => (
                      <Link
                        key={l.href}
                        href={l.href}
                        className="rounded-full border border-black/15 bg-white px-2.5 py-1 text-[11px] font-medium text-black/80 hover:border-black hover:text-black"
                      >
                        {l.label}
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
