import Link from "next/link";
import { fullGuides, italy, presentationSummary } from "@/concepts/shared/facts";
import { photoFor } from "@/concepts/shared/images";
import { Photo } from "@/concepts/shared/photo";
import { conceptPaths } from "@/concepts/shared/paths";

const paths = conceptPaths(1);

export function SundayHome() {
  const hub = italy();
  return (
    <article>
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,0.8fr)] lg:items-end">
        <div className="space-y-4">
          <p className="text-xs tracking-[0.22em] text-sea uppercase">Guides · Issue 01</p>
          <h1 className="max-w-xl text-5xl leading-[0.95] sm:text-6xl">A magazine, for the trip you have not booked yet.</h1>
          <p className="max-w-xl text-lg leading-relaxed">
            Somewhere Easy writes the guide, then takes the bookings off your list when you want that. Start with Italy, or open Rome.
          </p>
        </div>
        <Photo shot={photoFor("rome")} priority ratio="aspect-[4/5] sm:aspect-[4/3]" />
      </div>
      <section className="border-t border-line">
        <div className="mx-auto max-w-6xl px-4 py-8">
          <h2 className="text-3xl">In this issue</h2>
          <ol className="mt-6 divide-y divide-line border-y border-line">
            <Issue n="01" title={hub.name} href={paths.italy} note={presentationSummary(hub)} />
            {fullGuides().map((d, i) => (
              <Issue key={d.slug} n={String(i + 2).padStart(2, "0")} title={d.name} href={paths.place(d.slug)} note={presentationSummary(d)} />
            ))}
            <Issue n="04" title="Rome and London" href={paths.compare} note="A friend's comparison: when to go, where to sleep, and what we would book." />
          </ol>
        </div>
      </section>
    </article>
  );
}

function Issue({ n, title, href, note }: { n: string; title: string; href: string; note: string }) {
  return (
    <li>
      <Link href={href} className="grid gap-2 py-5 sm:grid-cols-[4rem_minmax(0,1fr)] sm:gap-6">
        <span className="text-sm text-sea">{n}</span>
        <span>
          <span className="block text-3xl">{title}</span>
          <span className="mt-1 block text-sm leading-relaxed text-muted">{note}</span>
        </span>
      </Link>
    </li>
  );
}
