import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Three design directions",
  description: "Three ways to redesign Somewhere Easy. Sample concepts, not the live site.",
};

const directions = [
  {
    href: "/concepts/1",
    name: "The Handle",
    thesis: "One setting for how much of the planning we take on. The dial is yours, not a score of the city.",
  },
  {
    href: "/concepts/2",
    name: "The Almanac",
    thesis: "A calm, print-quality travel almanac that you can talk to.",
  },
  {
    href: "/concepts/3",
    name: "The Decision Board",
    thesis: "Planning is a short series of decisions that collect into a trip draft.",
  },
];

export default function ConceptsIndex() {
  return (
    <div className="mx-auto min-h-screen max-w-xl px-4 py-16">
      <p className="text-sm text-muted">Somewhere Easy · sample concepts</p>
      <h1 className="mt-2 text-4xl">Three ways to plan</h1>
      <p className="mt-3 text-muted">
        These directions sit beside the live site. The guides, sample figures and routes underneath are the same.
      </p>
      <ol className="mt-8 divide-y divide-line border-y border-line">
        {directions.map((item, i) => (
          <li key={item.href} className="py-4">
            <Link href={item.href} className="block">
              <span className="text-sm text-muted">0{i + 1}</span>
              <span className="mt-1 block font-serif text-2xl">{item.name}</span>
              <span className="mt-1 block text-sm text-muted">{item.thesis}</span>
            </Link>
          </li>
        ))}
      </ol>
      <p className="mt-8 text-sm">
        <Link href="/" className="text-sea underline">
          Current site
        </Link>
      </p>
    </div>
  );
}
