import type { Metadata } from "next";
import { allRankings } from "@/lib/rankings";
import { Part, RowLink, Rows, Sheet, title } from "@/components/kit";

export const metadata: Metadata = {
  title: "Best places to go",
  description: "Rankings of the best places to visit by region, month and kind of traveler.",
  alternates: { canonical: "/best" },
};

export default function BestIndex() {
  const all = allRankings();
  const groups = [
    ["place", "By place", all.filter((r) => r.slug.startsWith("places-to-visit-in-"))],
    ["traveler", "By traveler", all.filter((r) => r.slug.startsWith("for-"))],
    ["month", "By month", all.filter((r) => r.slug.startsWith("in-"))],
  ] as const;
  return (
    <>
      <header className="pt-8 pb-10 sm:pt-12 sm:pb-14">
        <h1 className={title}>Best places to go</h1>
        <p className="mt-4 max-w-[38rem] text-[1.25rem] leading-[1.45] text-pretty sm:text-[1.375rem]">
          Short lists by place, by kind of traveler and by month. They draw on sample reviews for now, so read them as a preview.
        </p>
      </header>
      <Sheet>
        {groups.map(([id, heading, list]) => (
          <Part key={id} id={id} title={heading}>
            <Rows className="max-w-[46rem]">
              {list.map((r) => (
                <RowLink key={r.slug} href={`/best/${r.slug}`} title={r.title} />
              ))}
            </Rows>
          </Part>
        ))}
      </Sheet>
    </>
  );
}
