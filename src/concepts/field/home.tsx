import Link from "next/link";
import { italy, presentationSummary, fullGuides } from "@/concepts/shared/facts";
import { photoFor } from "@/concepts/shared/images";
import { Photo } from "@/concepts/shared/photo";
import { conceptPaths } from "@/concepts/shared/paths";
import { Stamp } from "@/concepts/field/shell";

const paths = conceptPaths(2);

export function FieldHome() {
  const hub = italy();
  return (
    <article className="mx-auto max-w-5xl px-4 py-10">
      <Stamp>Vol. I · Guides</Stamp>
      <h1 className="mt-6 max-w-2xl text-5xl leading-[1.02]">The land is waiting. The notes are already written.</h1>
      <p className="mt-4 max-w-xl text-lg leading-relaxed">
        These are field notes for US travelers: where to sleep, what to book, and the odd corner worth the walk. When you want us to handle the reservations, say so.
      </p>
      <ul className="mt-10 grid gap-8 sm:grid-cols-2">
        <Tile title={hub.name} href={paths.italy} note={presentationSummary(hub)} slug="italy" />
        {fullGuides().map((d) => (
          <Tile key={d.slug} title={d.name} href={paths.place(d.slug)} note={presentationSummary(d)} slug={d.slug} />
        ))}
        <li className="border border-line p-4">
          <Stamp>Pair</Stamp>
          <h2 className="mt-4 text-3xl">
            <Link href={paths.compare} className="underline-offset-4 hover:underline">Rome beside London</Link>
          </h2>
          <p className="mt-2 text-sm leading-relaxed">Two cities, told as a letter between friends. No scoreboard.</p>
        </li>
      </ul>
    </article>
  );
}

function Tile({ title, href, note, slug }: { title: string; href: string; note: string; slug: string }) {
  return (
    <li>
      <Photo shot={photoFor(slug)} ratio="aspect-[4/3]" />
      <h2 className="mt-3 text-3xl">
        <Link href={href} className="underline-offset-4 hover:underline">{title}</Link>
      </h2>
      <p className="mt-2 text-sm leading-relaxed">{note}</p>
    </li>
  );
}
