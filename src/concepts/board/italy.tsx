"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { isPlaceSlug, italy, italyPlaces, presentationSummary } from "@/concepts/shared/facts";
import { conceptPaths } from "@/concepts/shared/paths";
import { useDraft } from "@/concepts/board/draft";

const paths = conceptPaths(3);

export function BoardItaly() {
  const hub = italy();
  const router = useRouter();
  const { update, draft } = useDraft();

  return (
    <article className="space-y-6">
      <p className="text-sm text-muted">
        <Link href={paths.home} className="underline">Home</Link> / Italy
      </p>
      <header className="space-y-2">
        <h1 className="text-4xl">{hub.name}</h1>
        <p className="text-lg text-muted">{presentationSummary(hub)}</p>
      </header>
      {hub.advisory && (
        <p className="rounded-2xl bg-sun-soft px-4 py-3 text-sm">
          US advisory Level {hub.advisory.level}: {hub.advisory.summary}{" "}
          <a href={hub.advisory.url} className="underline" target="_blank" rel="noreferrer">
            Details
          </a>
        </p>
      )}
      <section className="space-y-2">
        <h2 className="text-2xl">Why go</h2>
        <ul className="space-y-1">
          {hub.whyGo.map((reason) => (
            <li key={reason}>{reason}</li>
          ))}
        </ul>
      </section>
      <section className="space-y-3">
        <h2 className="text-2xl">Pick a base</h2>
        <ul className="grid gap-3">
          {italyPlaces().map((d) => (
            <li key={d.slug} className="rounded-3xl border border-line bg-card p-4">
              <h3 className="font-serif text-2xl">{d.name}</h3>
              <p className="mt-1 text-sm">{presentationSummary(d)}</p>
              {isPlaceSlug(d.slug) ? (
                <button
                  type="button"
                  className="mt-3 rounded-full bg-sea px-4 py-2 text-sm font-medium text-white"
                  onClick={() => {
                    const slug = d.slug;
                    if (!isPlaceSlug(slug)) return;
                    update({ place: slug });
                    router.push(paths.place(slug));
                  }}
                >
                  {draft.place === d.slug ? "Continue this draft" : `Start with ${d.name}`}
                </button>
              ) : (
                <p className="mt-2 text-sm text-muted">The full guide is not in yet, so it cannot take a draft.</p>
              )}
            </li>
          ))}
        </ul>
      </section>
    </article>
  );
}
