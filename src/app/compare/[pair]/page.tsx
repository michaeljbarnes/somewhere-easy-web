import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Destination } from "@/lib/types";
import { guidePath, isFullGuide } from "@/lib/content";
import { canonicalPlacePath, comparablePlaces, placePairs, resolvePlacePair } from "@/lib/compare";
import { compareStory } from "@/lib/compareStory";
import { guidePhoto } from "@/lib/photos";
import { shown } from "@/lib/shown";
import { SITE_URL } from "@/lib/site";
import { Trail } from "@/components/Chrome";
import { ComparePicker } from "@/components/ComparePicker";
import { Bullets, buttonQuiet, h3, label, Part, prose, Sheet, small, tapLink, title } from "@/components/kit";
import { CreditList, Pic } from "@/components/Pic";

type Params = { pair: string };

export function generateStaticParams(): Params[] {
  return placePairs().map(([a, b]) => ({ pair: `${a}-vs-${b}` }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const r = resolvePlacePair((await params).pair);
  if (!r) return {};
  const [a, b] = r;
  const title = `${a.name} vs ${b.name}: which is better for your trip?`;
  return {
    title,
    description: `Compare ${a.name} and ${b.name} side by side: ratings, best months, costs, flight time, ease and who each suits.`,
    // One canonical order per pair, whichever way it was opened.
    alternates: { canonical: canonicalPath(a, b) },
  };
}

function canonicalPath(a: Destination, b: Destination) {
  return canonicalPlacePath(a.slug, b.slug);
}

export default async function ComparePlaces({ params }: { params: Promise<Params> }) {
  const r = resolvePlacePair((await params).pair);
  if (!r) notFound();
  const [a, b] = [shown(r[0]), shown(r[1])];
  const story = compareStory(a, b);
  const photos = [a, b].map((d) => ({ d, photo: guidePhoto(d.slug) }));
  const options = comparablePlaces().map((d) => ({ value: d.slug, label: d.name, group: isFullGuide(d) ? "Full guides" : "In brief" }));

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: `${a.name} vs ${b.name}`,
    about: [a, b].map((d) => ({ "@type": "Place", name: d.name, url: `${SITE_URL}${guidePath(d)}` })),
  };

  return (
    <>
      <Trail links={[{ name: "Compare", href: "/compare" }]} here={`${a.name} or ${b.name}`} />
      <header className="grid gap-x-12 gap-y-9 pt-6 pb-10 sm:pt-9 sm:pb-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)] lg:items-start">
        <div>
          <h1 className={title}>{story.title}</h1>
          <p className="mt-4 max-w-[38rem] text-[1.25rem] leading-[1.45] text-pretty sm:text-[1.375rem]">{story.dek}</p>
          <p className={`${prose} mt-4 max-w-[38rem] text-soft`}>{story.note}</p>
        </div>
        <div>
          <ul className="grid grid-cols-2 gap-3">
            {photos.map(({ d, photo }, i) => (
              <li key={d.slug}>
                {photo && <Pic photo={photo} lead={i === 0} sizes="(min-width: 1024px) 13rem, 50vw" max={500} className="aspect-[4/5] w-full border-[1.5px] border-ink" />}
                <p className={`${label} mt-2 font-bold`}>{d.name}</p>
              </li>
            ))}
          </ul>
          <CreditList photos={photos.map((x) => x.photo)} />
        </div>
      </header>

      <Sheet>
        {story.parts.map((c) => (
          <Part key={c.id} id={c.id} title={c.question}>
            <div className="grid gap-x-12 gap-y-7 md:grid-cols-2">
              {c.sides.map((s) => (
                <div key={s.d.slug}>
                  <h3 className={h3}>{s.d.name}</h3>
                  <div className={`${prose} mt-2 space-y-3`}>
                    {s.body.map((p) => (
                      <p key={p}>{p}</p>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            {c.take && (
              <p className={`${prose} mt-7 max-w-[42rem]`}>
                <strong>Our take.</strong> {c.take}
              </p>
            )}
          </Part>
        ))}

        <Part id="choose" title="So, which one?">
          <div className="grid gap-x-12 gap-y-10 md:grid-cols-2">
            {story.choose.map((x) => (
              <div key={x.d.slug}>
                <h3 className={h3}>Choose {x.d.name} for</h3>
                <Bullets items={x.reasons} className="mt-3" />
                {x.caution && (
                  <p className={`${prose} mt-4`}>
                    <strong>One caution.</strong> {x.caution}
                  </p>
                )}
                <p className="mt-5">
                  <Link href={guidePath(x.d)} className={buttonQuiet}>
                    Open the {x.d.name} guide
                  </Link>
                </p>
              </div>
            ))}
          </div>
        </Part>

        {story.faqs.length > 0 && (
          <Part id="faq" title="Quick answers">
            <div className="max-w-[42rem]">
              {story.faqs.map((f) => (
                <div key={f.q} className="border-t border-dashed border-pencil py-5 first:border-t-0 first:pt-0 last:pb-0">
                  <h3 className={h3}>{f.q}</h3>
                  <p className={`${prose} mt-2`}>{f.a}</p>
                  {f.links?.map((l) => (
                    <p key={l.href}>
                      <a href={l.href} rel="noreferrer" className={`${tapLink} text-[1.0625rem] font-semibold`}>
                        {l.label}
                      </a>
                    </p>
                  ))}
                </div>
              ))}
            </div>
            <p className={`${small} mt-6`}>Sample figures, worked out from the two guides.</p>
          </Part>
        )}

        <Part id="other" title="Compare two others">
          <ComparePicker options={options} base="/compare" initialA={a.slug} initialB={b.slug} noun="place" />
        </Part>
      </Sheet>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </>
  );
}
