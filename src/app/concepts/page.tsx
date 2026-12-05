import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Three guide directions",
  description: "Three editorial ways to read Somewhere Easy destination guides.",
};

const directions = [
  {
    href: "/concepts/1",
    name: "The Sunday Supplement",
    thesis: "A magazine issue: numbered sections, one accent, and the city in a full photograph.",
  },
  {
    href: "/concepts/2",
    name: "The Field Guide",
    thesis: "Warm notes from the road, with stamps, detours, and a route through Italy.",
  },
  {
    href: "/concepts/3",
    name: "The Postcard",
    thesis: "The photograph leads. The advice sits in the caption, and planning stays quiet.",
  },
];

export default function ConceptsIndex() {
  return (
    <div className="mx-auto min-h-screen max-w-xl px-4 py-16">
      <p className="text-sm text-muted">Somewhere Easy · guide concepts</p>
      <h1 className="mt-2 text-4xl">Three ways to read a city</h1>
      <p className="mt-3 text-muted">
        These are destination guides, not the planning app. The live site is unchanged.
      </p>
      <ol className="mt-8 divide-y divide-line border-y border-line">
        {directions.map((item, index) => (
          <li key={item.href} className="py-4">
            <Link href={item.href} className="block">
              <span className="text-sm text-muted">0{index + 1}</span>
              <span className="mt-1 block font-serif text-2xl">{item.name}</span>
              <span className="mt-1 block text-sm text-muted">{item.thesis}</span>
            </Link>
          </li>
        ))}
      </ol>
      <p className="mt-8 text-sm">
        <Link href="/" className="text-sea underline">Current site</Link>
      </p>
    </div>
  );
}
