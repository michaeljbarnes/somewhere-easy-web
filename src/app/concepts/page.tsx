import type { Metadata } from "next";
import Link from "next/link";
import { PHOTOS, photoSrc } from "@/components/concepts/photos";

export const metadata: Metadata = {
  title: "Three Guide Website Directions — Somewhere Easy",
  description:
    "Three simplified editorial destination-guide directions for Somewhere Easy: The Sunday Supplement, The Field Guide, and The Postcard & Friend.",
};

const DIRECTIONS = [
  {
    id: 1,
    name: "The Sunday Supplement",
    subtitle: "Crisp Print Travel Magazine · Lora + Inter · Cobalt",
    photoKey: "rome-hero" as const,
    accent: "#1D3C6E",
    canvas: "#FFFFFF",
    ink: "#141413",
    summary:
      "Pure white paper, single-column magazine typography, wide quiet photography, and a calm cobalt accent.",
    references: "Condé Nast Traveler · AFAR · Cereal · Monocle · SUITCASE",
    links: [
      { label: "Italy hub", href: "/concepts/1/guides/europe/italy" },
      { label: "Rome guide", href: "/concepts/1/guides/europe/italy/rome" },
      { label: "Rome vs. London", href: "/concepts/1/compare/rome-vs-london" },
    ],
  },
  {
    id: 2,
    name: "The Field Guide",
    subtitle: "Warm, Friendly & Easy to Scan · Bricolage + Jakarta · Forest Green",
    photoKey: "italy-hero" as const,
    accent: "#1E5B45",
    canvas: "#FAF6EE",
    ink: "#182620",
    summary:
      "Sunlit sand background, clean white rounded cards, approachable headings, and pill navigation that reads effortlessly on a phone.",
    references: "Wildsam · Hipcamp · Rick Steves (structure) · Headspace",
    links: [
      { label: "Italy hub", href: "/concepts/2/guides/europe/italy" },
      { label: "Rome guide", href: "/concepts/2/guides/europe/italy/rome" },
      { label: "Rome vs. London", href: "/concepts/2/compare/rome-vs-london" },
    ],
  },
  {
    id: 3,
    name: "The Postcard & Friend",
    subtitle: "Photo-Led & Modern · DM Sans · Venetian Crimson",
    photoKey: "rome-trastevere" as const,
    accent: "#9E2A2B",
    canvas: "#FAFAFA",
    ink: "#141413",
    summary:
      "Full-bleed destination photography paired with gallery-white reading space and one clean sans-serif font throughout.",
    references: "Black Tomato · Mr & Mrs Smith · Fora Travel · Kinfolk · The Infatuation",
    links: [
      { label: "Italy hub", href: "/concepts/3/guides/europe/italy" },
      { label: "Rome guide", href: "/concepts/3/guides/europe/italy/rome" },
      { label: "Rome vs. London", href: "/concepts/3/compare/rome-vs-london" },
    ],
  },
];

export default function ConceptsIndexPage() {
  return (
    <div className="concepts-gallery min-h-screen bg-[#f6f6f4] px-5 py-12 sm:px-8 sm:py-16">
      <div className="mx-auto max-w-5xl space-y-12">
        <header className="flex flex-wrap items-end justify-between gap-4 border-b border-black/15 pb-8">
          <div className="max-w-2xl space-y-3">
            <h1 className="text-3xl font-semibold tracking-tight text-[#141413] sm:text-5xl">
              Three directions for Somewhere Easy
            </h1>
            <p className="text-base leading-relaxed text-[#3a3a37] sm:text-lg">
              Each direction covers Home, Italy, Rome plus all ten guide tabs, Rome vs. London, and a single quiet chat
              invite. Sample destination content for design review.
            </p>
          </div>
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center rounded-md border border-black/20 bg-white px-4 text-sm font-medium text-[#141413] hover:border-black"
          >
            View live site →
          </Link>
        </header>

        <div className="space-y-8">
          {DIRECTIONS.map((d) => (
            <article
              key={d.id}
              className="grid overflow-hidden rounded-2xl border border-black/10 md:grid-cols-12"
              style={{ backgroundColor: d.canvas, color: d.ink }}
            >
              <Link href={`/concepts/${d.id}`} className="group block md:col-span-5">
                <div className="aspect-[16/10] h-full w-full overflow-hidden md:aspect-auto">
                  <img
                    src={photoSrc(d.photoKey, 860)}
                    alt={PHOTOS[d.photoKey].alt}
                    loading="eager"
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.02]"
                  />
                </div>
              </Link>

              <div className="flex flex-col justify-between gap-5 p-6 sm:p-8 md:col-span-7">
                <div className="space-y-3">
                  <p className="text-sm font-medium" style={{ color: d.accent }}>
                    Direction {d.id} · {d.subtitle}
                  </p>
                  <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                    <Link href={`/concepts/${d.id}`} className="hover:underline underline-offset-4">
                      {d.name}
                    </Link>
                  </h2>
                  <p className="text-base leading-relaxed opacity-90">{d.summary}</p>
                  <p className="text-sm opacity-75">References: {d.references}</p>
                </div>

                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-2">
                  <Link
                    href={`/concepts/${d.id}`}
                    className="inline-flex min-h-[44px] items-center rounded-md px-5 text-sm font-medium text-white transition hover:opacity-90"
                    style={{ backgroundColor: d.accent }}
                  >
                    Open /concepts/{d.id} →
                  </Link>
                  {d.links.map((l) => (
                    <Link
                      key={l.href}
                      href={l.href}
                      className="inline-flex min-h-[44px] items-center text-sm font-medium underline underline-offset-4 hover:opacity-80"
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
