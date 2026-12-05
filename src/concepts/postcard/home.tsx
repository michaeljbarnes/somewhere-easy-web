import Link from "next/link";
import { italy, presentationSummary } from "@/concepts/shared/facts";
import { photos } from "@/concepts/shared/images";
import { conceptPaths } from "@/concepts/shared/paths";

const paths = conceptPaths(3);

export function PostcardHome() {
  const hub = italy();
  return (
    <article>
      <section className="relative min-h-[78vh] bg-ink text-white">
        <img src={photos.rome.src} alt={photos.rome.alt} width={1800} height={1200} className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-black/20" />
        <div className="relative flex min-h-[78vh] flex-col justify-end px-4 py-10 sm:px-10">
          <p className="text-xs tracking-[0.28em] uppercase">Guides</p>
          <h1 className="mt-3 max-w-3xl text-5xl leading-[0.95] text-white sm:text-7xl">See the city first. We'll handle the rest.</h1>
          <p className="mt-4 max-w-lg text-lg text-white">Rome, London, and the country between the photographs.</p>
        </div>
      </section>
      <ul className="mx-auto grid max-w-6xl gap-px bg-line px-4 py-8 sm:grid-cols-3 sm:px-0">
        <Band href={paths.italy} title={hub.name} note={presentationSummary(hub)} src={photos.amalfi.src} alt={photos.amalfi.alt} />
        <Band href={paths.place("rome")} title="Rome" note="Timed tickets, long lunches, a walkable center." src={photos.pantheon.src} alt={photos.pantheon.alt} />
        <Band href={paths.place("london")} title="London" note="Museums you can walk into, and a river that organizes the day." src={photos.londonBridge.src} alt={photos.londonBridge.alt} />
      </ul>
      <p className="mx-auto max-w-6xl px-4 pb-8 text-sm">
        <Link href={paths.compare} className="underline">Rome and London, side by side</Link>
      </p>
    </article>
  );
}

function Band({ href, title, note, src, alt }: { href: string; title: string; note: string; src: string; alt: string }) {
  return (
    <li className="bg-paper">
      <Link href={href} className="block">
        <img src={src} alt={alt} width={900} height={700} className="aspect-[4/5] w-full object-cover" />
        <span className="block px-3 py-4">
          <span className="block font-serif text-3xl">{title}</span>
          <span className="mt-1 block text-sm leading-relaxed text-muted">{note}</span>
        </span>
      </Link>
    </li>
  );
}
