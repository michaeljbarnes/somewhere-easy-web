import type { Metadata } from "next";
import Link from "next/link";
import { atlas, guidePath, isFullGuide } from "@/lib/shown";
import { h2, RowLink, Rows, Sheet, title } from "@/components/kit";

export const metadata: Metadata = {
  title: "Travel guides",
  description: "Destination guides by region, country and city.",
  alternates: { canonical: "/guides" },
};

const headLink = "inline-flex min-h-11 items-center gap-2 underline decoration-[1.5px] underline-offset-4 hover:bg-sun";

export default function GuidesIndex() {
  return (
    <>
      <header className="pt-8 pb-10 sm:pt-12 sm:pb-14">
        <h1 className={title}>Travel guides</h1>
        <p className="mt-4 max-w-[38rem] text-[1.25rem] leading-[1.45] text-pretty sm:text-[1.375rem]">
          Every guide we have, by region and country. Full guides cover a city in ten sections. The ones marked in brief are still being written.
        </p>
      </header>
      <Sheet>
        {atlas().map(({ region, countries }) => (
          <section key={region.slug} aria-labelledby={region.slug} className="py-10 sm:py-14">
            <h2 id={region.slug} className={h2}>
              <Link href={guidePath(region)} className={headLink}>
                {region.name}
              </Link>
            </h2>
            {countries.map(({ country, places }) => (
              <div key={country.slug} className="mt-8 max-w-[46rem]">
                <h3 className="text-[1.5rem] leading-tight font-bold">
                  <Link href={guidePath(country)} className={headLink}>
                    {country.name}
                  </Link>
                </h3>
                <Rows className="mt-2">
                  {places.map((x) => (
                    <RowLink key={x.slug} href={guidePath(x)} title={x.name} tag={isFullGuide(x) ? "Full guide" : "In brief"} text={x.summary} />
                  ))}
                </Rows>
              </div>
            ))}
          </section>
        ))}
      </Sheet>
    </>
  );
}
