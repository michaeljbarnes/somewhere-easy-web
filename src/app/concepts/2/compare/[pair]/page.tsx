import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { compareStory } from "../../../_shared/compare";
import { fullPairs, pairMetadata, resolveFullPair } from "../../../_shared/guides";
import { cGuide } from "../../../_shared/paths";
import { guidePhoto } from "../../../_shared/photos";
import { AskUs, Cover, coverColors, hand, link, More, Print, prose, SampleNote, sheet, type } from "../../_ui/kit";

type Params = { pair: string };

export const dynamicParams = false;

export function generateStaticParams(): Params[] {
  return fullPairs().map(([a, b]) => ({ pair: `${a.slug}-vs-${b.slug}` }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const pair = resolveFullPair((await params).pair);
  return pair ? pairMetadata(pair[0], pair[1]) : {};
}

const h2 = "text-[clamp(1.6rem,6vw,2.2rem)] leading-[1.05] font-bold tracking-[-0.02em] text-balance [font-stretch:88%]";

function Tick() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden className="mt-1 size-5 shrink-0 fill-none stroke-f-ink" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 3.5h14v13H3z" />
      <path d="M6 10.5l3 3 6.5-8" className="stroke-f-stamp" strokeWidth="2.2" />
    </svg>
  );
}

export default async function ComparePage({ params }: { params: Promise<Params> }) {
  const pair = resolveFullPair((await params).pair);
  if (!pair) notFound();
  const [a, b] = pair;
  const story = compareStory(a, b);
  const parts = [...story.chapters.map((c) => ({ id: c.id, title: c.title })), { id: "choose", title: "So, which one?" }, { id: "faq", title: "Quick answers" }];
  return (
    <div>
      <header className="grid items-center gap-x-12 gap-y-9 pt-7 sm:pt-10 lg:grid-cols-[minmax(0,1fr)_25rem]">
        <div>
          <p className={`${type} text-f-soft`}>Compare · A sample comparison</p>
          <h1 className="mt-3 text-[clamp(3.4rem,16vw,8rem)] leading-[0.86] font-extrabold tracking-[-0.015em] text-balance uppercase [font-stretch:75%]">{story.title}</h1>
          <p className="mt-5 max-w-[36rem] text-[1.3rem] leading-[1.4] text-pretty sm:text-[1.45rem]">{story.dek}</p>
        </div>
        <div className="mx-auto grid w-full max-w-[25rem] grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-3">
          <Cover d={a} className="-rotate-2" />
          <span aria-hidden className={`${hand} text-[2rem] font-bold text-f-stamp`}>
            or
          </span>
          <Cover d={b} className="rotate-2" />
        </div>
      </header>

      <nav aria-label="In this comparison" className="mt-10">
        <ol className="flex flex-wrap gap-1.5">
          {parts.map((c, i) => (
            <li key={c.id}>
              <a href={`#${c.id}`} className="flex items-center gap-1.5 border-[1.5px] border-f-ink bg-f-land px-2.5 py-2 text-[0.875rem] leading-none font-medium hover:bg-f-sun">
                <span className="font-f-type text-[11px] text-f-soft">{String(i + 1).padStart(2, "0")}</span>
                {c.title}
              </a>
            </li>
          ))}
        </ol>
      </nav>

      <div className="mt-9 grid items-start gap-x-12 gap-y-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)]">
        <section aria-label="A note from us" className="relative">
          <span aria-hidden className="absolute -top-2.5 right-10 z-10 h-5 w-20 rotate-2 bg-f-tape/90" />
          <div className={`${sheet} px-5 pt-5 pb-4 sm:px-8`}>
            <div className="f-ruled space-y-[2rem] text-[1.125rem]">
              {story.note.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
            <p className={`${hand} mt-4 text-[1.125rem] text-f-stamp`}>From us at Somewhere Easy</p>
            <SampleNote className="mt-1">Sample copy, drawn from the two guides.</SampleNote>
          </div>
        </section>
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-1 lg:gap-7">
          {pair.map((d, i) => (
            <Print key={d.slug} photo={guidePhoto(d.slug)} lead={i === 0} sizes="(min-width: 1024px) 22rem, 50vw" tilt={i} caption={d.name} />
          ))}
        </div>
      </div>

      <div className="mt-12 space-y-7">
        {story.chapters.map((c, i) => (
          <section key={c.id} id={c.id} aria-labelledby={`${c.id}-title`} className={`${sheet} scroll-mt-4 px-5 py-6 sm:px-8 sm:py-8`}>
            <p className={`${type} text-f-soft`}>
              No. {String(i + 1).padStart(2, "0")} · {c.title}
            </p>
            <h2 id={`${c.id}-title`} className={`${h2} mt-1.5`}>
              {c.question}
            </h2>
            <div className="mt-5 grid gap-x-10 gap-y-6 sm:grid-cols-2">
              {c.sides.map((s) => (
                <div key={s.d.slug}>
                  <h3 className={`inline-block px-2 py-1 font-f-type text-[12px] leading-none font-bold tracking-[0.1em] uppercase ${coverColors(s.d)}`}>{s.d.name}</h3>
                  <div className="mt-3 space-y-3 text-[1.0625rem] leading-[1.6]">
                    {s.body.map((p) => (
                      <p key={p}>{p}</p>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            {c.take && (
              <p className="mt-6 border-t border-dashed border-f-pencil pt-4">
                <span className={`${type} block text-f-soft`}>Our take</span>
                <span className={`${hand} mt-1 block text-[1.35rem] font-semibold text-pretty`}>
                  <span className="f-mark">{c.take}</span>
                </span>
              </p>
            )}
          </section>
        ))}
      </div>

      <section id="choose" aria-labelledby="choose-title" className="mt-14 scroll-mt-4">
        <p className={`${type} text-f-soft`}>The short version</p>
        <h2 id="choose-title" className="mt-2 text-[clamp(2.6rem,11vw,4.5rem)] leading-[0.9] font-extrabold tracking-[-0.02em] uppercase [font-stretch:75%]">
          So, which one?
        </h2>
        <div className="mt-7 grid gap-6 sm:grid-cols-2">
          {story.choose.map((x) => (
            <div key={x.d.slug} className={`${sheet} px-5 py-6 sm:px-7`}>
              <h3 className="text-[1.6rem] leading-tight font-bold [font-stretch:88%]">
                Choose <span className={`px-1.5 ${coverColors(x.d)}`}>{x.d.name}</span> for
              </h3>
              <ul className="mt-4 space-y-2.5 text-[1.0625rem] leading-snug">
                {x.reasons.map((r) => (
                  <li key={r} className="flex gap-3">
                    <Tick />
                    <span>{r}</span>
                  </li>
                ))}
              </ul>
              {x.caution && (
                <p className={`${hand} mt-4 text-[1.0625rem] text-f-stamp`}>
                  One caution: {x.caution.replace(/^./, (ch) => ch.toLowerCase())}
                </p>
              )}
              <p className="mt-5">
                <More href={cGuide(2, x.d)}>Open the {x.d.name} guide</More>
              </p>
            </div>
          ))}
        </div>
      </section>

      <section id="faq" aria-labelledby="faq-title" className={`${sheet} mt-12 scroll-mt-4 px-5 py-6 sm:px-8 sm:py-8`}>
        <p className={`${type} text-f-soft`}>Quick answers</p>
        <h2 id="faq-title" className={`${h2} mt-1.5`}>
          Questions people ask about {a.name} and {b.name}
        </h2>
        <div className="mt-4">
          {story.faqs.map((f) => (
            <div key={f.q} className="border-t border-dashed border-f-pencil py-5 last:pb-0">
              <h3 className="text-[1.3rem] leading-snug font-bold [font-stretch:88%]">{f.q}</h3>
              <p className={`${prose} mt-2 max-w-[46rem]`}>{f.a}</p>
              {f.links && (
                <ul className="mt-2 flex flex-wrap gap-x-5 text-[0.9375rem]">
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
          ))}
        </div>
      </section>

      <AskUs d={a} about={`${a.name} or ${b.name}`} starters={[`${a.name} or ${b.name} for a first trip abroad?`, `Which is better with kids, ${a.name} or ${b.name}?`]} className="mt-12 max-w-[44rem]" />
    </div>
  );
}
