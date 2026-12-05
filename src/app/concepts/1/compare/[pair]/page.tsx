import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { compareStory } from "../../../_shared/compare";
import { fullPairs, pairMetadata, resolveFullPair } from "../../../_shared/guides";
import { cGuide } from "../../../_shared/paths";
import { guidePhoto } from "../../../_shared/photos";
import { AskUs, Figure, inkOf, Kicker, label, link, More, prose, SampleNote } from "../../_ui/kit";

type Params = { pair: string };

export const dynamicParams = false;

export function generateStaticParams(): Params[] {
  return fullPairs().map(([a, b]) => ({ pair: `${a.slug}-vs-${b.slug}` }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const pair = resolveFullPair((await params).pair);
  return pair ? pairMetadata(pair[0], pair[1]) : {};
}

export default async function ComparePage({ params }: { params: Promise<Params> }) {
  const pair = resolveFullPair((await params).pair);
  if (!pair) notFound();
  const [a, b] = pair;
  const story = compareStory(a, b);
  return (
    <div>
      <header className="pt-8 text-center sm:pt-12">
        <Kicker>Compare · A sample comparison</Kicker>
        <h1 className="mt-4 font-s-display text-[clamp(3.25rem,15vw,9rem)] leading-[0.9] font-normal tracking-[-0.035em] text-balance">{story.title}</h1>
        <p className="mx-auto mt-6 max-w-[38rem] font-s-text text-[1.25rem] leading-[1.4] text-pretty italic sm:text-[1.5rem]">{story.dek}</p>
        <div className="-mx-5 mt-8 grid grid-cols-2 gap-1 sm:mx-0 sm:mt-10 sm:gap-4">
          {pair.map((d, i) => (
            <Figure
              key={d.slug}
              photo={guidePhoto(d.slug)}
              lead={i === 0}
              sizes="(min-width: 1216px) 37rem, 50vw"
              max={1280}
              shape="aspect-[4/5] sm:aspect-[4/3]"
              caption={d.name}
              className="text-left [&>figcaption]:px-2 sm:[&>figcaption]:px-0"
            />
          ))}
        </div>
      </header>

      <div className="mt-10 lg:mt-14 lg:grid lg:grid-cols-[15rem_minmax(0,50rem)] lg:justify-center lg:gap-x-14 xl:gap-x-16">
        <article className="max-w-[50rem] lg:col-start-2 lg:row-start-1">
          <section aria-label="A note from us">
            <div className={`${prose} max-w-[44rem] space-y-4 sm:text-[1.25rem] sm:leading-[1.6]`}>
              {story.note.map((p, i) => (
                <p key={i} className={i === 0 ? "s-dropcap" : ""}>
                  {p}
                </p>
              ))}
            </div>
            <SampleNote className="mt-4">From us at Somewhere Easy. Sample copy, drawn from the two guides.</SampleNote>
          </section>

          {story.chapters.map((c, i) => (
            <section key={c.id} id={c.id} aria-labelledby={`${c.id}-title`} className="mt-12 scroll-mt-6 border-t border-s-ink pt-5">
              <Kicker>
                No. {String(i + 1).padStart(2, "0")} · {c.title}
              </Kicker>
              <h2 id={`${c.id}-title`} className="mt-2 font-s-display text-[clamp(1.75rem,6vw,2.5rem)] leading-[1.08] font-medium tracking-[-0.01em] text-balance">
                {c.question}
              </h2>
              <div className="mt-5 grid gap-x-10 gap-y-6 sm:grid-cols-2">
                {c.sides.map((s) => (
                  <div key={s.d.slug} data-ink={inkOf(s.d)} className="border-t-2 border-(--accent) pt-3">
                    <h3 className={`${label} text-(--accent)`}>{s.d.name}</h3>
                    <div className="mt-2 space-y-3 font-s-text text-[1.0625rem] leading-[1.6]">
                      {s.body.map((p) => (
                        <p key={p}>{p}</p>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
              {c.take && (
                <p className="mt-6 border-l-2 border-s-ink pl-4 font-s-display text-[1.35rem] leading-[1.3] font-medium text-pretty italic">
                  <span className={`${label} mb-1.5 block text-s-soft not-italic`}>Our take</span>
                  {c.take}
                </p>
              )}
            </section>
          ))}

          <section id="choose" aria-labelledby="choose-title" className="mt-14 scroll-mt-6 border-t-2 border-s-ink pt-5">
            <Kicker>The short version</Kicker>
            <h2 id="choose-title" className="mt-2 font-s-display text-[clamp(2.25rem,9vw,3.75rem)] leading-none font-normal tracking-[-0.02em]">
              So, which one?
            </h2>
            <div className="mt-6 grid gap-x-10 gap-y-8 sm:grid-cols-2">
              {story.choose.map((x) => (
                <div key={x.d.slug} data-ink={inkOf(x.d)}>
                  <h3 className="font-s-display text-[1.75rem] leading-tight font-medium">
                    Choose <span className="text-(--accent)">{x.d.name}</span> for
                  </h3>
                  <ul className="mt-3 font-s-text text-[1.0625rem] leading-snug">
                    {x.reasons.map((r) => (
                      <li key={r} className="border-t border-s-rule py-2.5">
                        {r}
                      </li>
                    ))}
                  </ul>
                  {x.caution && (
                    <p className="mt-3 font-s-text text-[1rem] leading-snug text-s-soft">
                      <span className="font-semibold text-s-ink">One caution.</span> {x.caution}
                    </p>
                  )}
                  <p className="mt-4">
                    <More href={cGuide(1, x.d)}>Read the {x.d.name} guide</More>
                  </p>
                </div>
              ))}
            </div>
          </section>

          <section id="faq" aria-labelledby="faq-title" className="mt-14 scroll-mt-6 border-t-2 border-s-ink pt-5">
            <Kicker>Quick answers</Kicker>
            <h2 id="faq-title" className="mt-2 font-s-display text-[clamp(1.75rem,6vw,2.5rem)] leading-[1.08] font-medium">
              Questions people ask about {a.name} and {b.name}
            </h2>
            <div className="mt-4">
              {story.faqs.map((f) => (
                <div key={f.q} className="border-t border-s-rule py-5">
                  <h3 className="font-s-display text-[1.4rem] leading-snug font-medium">{f.q}</h3>
                  <p className={`${prose} mt-2`}>{f.a}</p>
                  {f.links && (
                    <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-1 font-s-label text-[13px]">
                      {f.links.map((l) => (
                        <li key={l.href}>
                          <a href={l.href} rel="noreferrer" className={`${link} inline-block py-1`}>
                            {l.label}
                          </a>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          </section>

          <AskUs d={a} about={`${a.name} or ${b.name}`} starters={[`${a.name} or ${b.name} for a first trip abroad?`, `Which is better with kids, ${a.name} or ${b.name}?`]} className="mt-12" />
        </article>

        <aside className="mt-12 lg:col-start-1 lg:row-start-1 lg:mt-0">
          <nav aria-label="In this comparison" className="lg:sticky lg:top-6">
            <p className={`${label} border-t-2 border-s-ink pt-2`}>In this comparison</p>
            <ol className="mt-2 grid grid-cols-2 gap-x-4 lg:grid-cols-1">
              {[...story.chapters.map((c) => ({ id: c.id, title: c.title })), { id: "choose", title: "So, which one?" }, { id: "faq", title: "Quick answers" }].map((c, i) => (
                <li key={c.id} className="border-b border-s-rule">
                  <a href={`#${c.id}`} className="flex items-baseline gap-2.5 py-2 font-s-text text-[0.95rem] leading-tight hover:text-(--accent)">
                    <span className="font-s-label text-[11px] font-semibold tracking-[0.08em] tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                    {c.title}
                  </a>
                </li>
              ))}
            </ol>
            <ul className="mt-6 space-y-1 font-s-label text-[13px]">
              {pair.map((d) => (
                <li key={d.slug}>
                  <Link href={cGuide(1, d)} className={`${link} inline-block py-1`}>
                    The {d.name} guide
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </aside>
      </div>
    </div>
  );
}
