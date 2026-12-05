import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { compareStory } from "../../../_shared/compare";
import { fullPairs, pairMetadata, resolveFullPair } from "../../../_shared/guides";
import { cGuide } from "../../../_shared/paths";
import { Credit, Pic } from "../../../_shared/Pic";
import { guidePhoto, morePhotos } from "../../../_shared/photos";
import { caps, h2, Head, lede, link, More, name, Postcard, prose, SampleNote, Shot, small, wrap } from "../../_ui/kit";

type Params = { pair: string };

export const dynamicParams = false;

export function generateStaticParams(): Params[] {
  return fullPairs().map(([a, b]) => ({ pair: `${a.slug}-vs-${b.slug}` }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const pair = resolveFullPair((await params).pair);
  return pair ? pairMetadata(pair[0], pair[1]) : {};
}

const two = (n: number) => String(n).padStart(2, "0");

export default async function ComparePage({ params }: { params: Promise<Params> }) {
  const pair = resolveFullPair((await params).pair);
  if (!pair) notFound();
  const [a, b] = pair;
  const story = compareStory(a, b);
  const parts = [...story.chapters.map((c) => ({ id: c.id, title: c.title })), { id: "choose", title: "So, which one?" }, { id: "faq", title: "Quick answers" }];
  return (
    <div>
      <figure>
        <div className="grid grid-cols-2 gap-px">
          {pair.map((d, i) => (
            <Pic key={d.slug} photo={guidePhoto(d.slug)} sizes="50vw" lead={i === 0} className="aspect-[4/5] w-full sm:aspect-[3/2] lg:aspect-[16/9]" />
          ))}
        </div>
        <figcaption className={`${wrap} ${small} grid grid-cols-2 gap-x-4 pt-2.5`}>
          {pair.map((d, i) => (
            <span key={d.slug} className={i ? "text-right" : ""}>
              {guidePhoto(d.slug).caption}. <Credit photo={guidePhoto(d.slug)} />
            </span>
          ))}
        </figcaption>
      </figure>
      <header className={`${wrap} pt-8 text-center sm:pt-12`}>
        <p className={`${caps} text-p-brass`}>Compare · A sample comparison</p>
        <h1 className={`${name} mt-5 pl-[0.12em] text-[clamp(2.5rem,12vw,6.5rem)] text-balance`}>{story.title}</h1>
        <p className={`${lede} mx-auto mt-6 max-w-[40rem] text-pretty`}>{story.dek}</p>
      </header>

      <nav aria-label="In this comparison" className="mt-9 border-y border-p-seam">
        <ol className={`${wrap} ${caps} flex flex-wrap justify-center gap-x-6 sm:gap-x-8`}>
          {parts.map((c) => (
            <li key={c.id}>
              <a href={`#${c.id}`} className="inline-block py-3.5 text-p-mist hover:text-p-bone">
                {c.title}
              </a>
            </li>
          ))}
        </ol>
      </nav>

      <section aria-label="A note from us" className={`${wrap} mt-14 sm:mt-20`}>
        <div className="mx-auto max-w-[44rem]">
          <p className={`${caps} text-p-brass`}>A note from us</p>
          <div className={`${lede} mt-5 space-y-5`}>
            {story.note.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
          <SampleNote className="mt-5">Sample copy, drawn from the two guides.</SampleNote>
        </div>
      </section>

      <div className="mt-4 sm:mt-8">
        {story.chapters.map((c, i) => (
          <section key={c.id} id={c.id} aria-labelledby={`${c.id}-title`} className={`${wrap} mt-12 scroll-mt-4 sm:mt-16`}>
            <div className="border-t border-p-seam pt-7">
              <p className={`${caps} text-p-brass`}>
                {two(i + 1)} · {c.title}
              </p>
              <h2 id={`${c.id}-title`} className={`${h2} mt-3`}>
                {c.question}
              </h2>
              <div className="mt-7 grid gap-x-14 gap-y-8 md:grid-cols-2">
                {c.sides.map((s) => (
                  <div key={s.d.slug}>
                    <h3 className={`${name} text-[1.5rem]`}>{s.d.name}</h3>
                    <div className={`${prose} mt-3 space-y-3`}>
                      {s.body.map((p) => (
                        <p key={p}>{p}</p>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
              {c.take && (
                <p className="mt-8 border-l border-p-brass pl-5">
                  <span className={`${caps} block text-p-mist`}>Our take</span>
                  <span className="mt-1.5 block max-w-[44rem] text-[1.4rem] leading-snug font-light text-pretty">{c.take}</span>
                </p>
              )}
            </div>
          </section>
        ))}
      </div>

      <section id="choose" aria-labelledby="choose-title" className="mt-20 scroll-mt-4 sm:mt-28">
        <div className={`${wrap} text-center`}>
          <p className={`${caps} text-p-brass`}>The short version</p>
          <h2 id="choose-title" className={`${name} mt-4 pl-[0.12em] text-[clamp(2.25rem,10vw,4.5rem)] text-balance`}>
            So, which one?
          </h2>
        </div>
        <div className={`${wrap} mt-10 grid gap-x-6 gap-y-14 md:grid-cols-2 lg:gap-x-10`}>
          {story.choose.map((x) => (
            <div key={x.d.slug}>
              <Shot photo={morePhotos(x.d.slug)[0] ?? guidePhoto(x.d.slug)} shape="aspect-[3/2]" sizes="(min-width: 768px) 50vw, 100vw" />
              <h3 className="mt-7 text-[1.9rem] leading-tight font-light">Choose {x.d.name} for</h3>
              <ul className="mt-4 border-t border-p-seam text-[1.0625rem] leading-snug">
                {x.reasons.map((r) => (
                  <li key={r} className="flex gap-3 border-b border-p-seam py-3.5">
                    <span aria-hidden className="text-p-brass">
                      —
                    </span>
                    <span>{r}</span>
                  </li>
                ))}
              </ul>
              {x.caution && (
                <p className="mt-5 text-[1.0625rem] leading-relaxed text-p-mist">
                  <span className={`${caps} mr-2 text-p-brass`}>One caution</span>
                  {x.caution}
                </p>
              )}
              <p className="mt-7">
                <More href={cGuide(3, x.d)}>Open the {x.d.name} guide</More>
              </p>
            </div>
          ))}
        </div>
      </section>

      <section id="faq" aria-labelledby="faq-title" className={`${wrap} mt-20 scroll-mt-4 sm:mt-28`}>
        <div className="border-t border-p-seam pt-7">
          <Head kicker="Quick answers" title={`Questions people ask about ${a.name} and ${b.name}`} id="faq-title" />
        </div>
        <div className="mt-7 border-t border-p-seam">
          {story.faqs.map((f) => (
            <div key={f.q} className="grid gap-x-14 gap-y-2 border-b border-p-seam py-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)]">
              <h3 className="text-[1.4rem] leading-snug font-light">{f.q}</h3>
              <div>
                <p className={prose}>{f.a}</p>
                {f.links && (
                  <ul className="mt-2 flex flex-wrap gap-x-6 text-[1rem]">
                    {f.links.map((l) => (
                      <li key={l.href}>
                        <a href={l.href} rel="noreferrer" className={`${link} inline-block py-1.5`}>
                          {l.label}
                        </a>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      <div className={`${wrap} mt-16 sm:mt-24`}>
        <Postcard
          d={a}
          about={`${a.name} or ${b.name}`}
          starters={[`${a.name} or ${b.name} for a first trip abroad?`, `Which is better with kids, ${a.name} or ${b.name}?`]}
          className="mx-auto max-w-[60rem]"
        />
      </div>
    </div>
  );
}
