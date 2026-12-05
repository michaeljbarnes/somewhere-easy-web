import type { Metadata } from "next";
import Link from "next/link";
import { children, destinations, guidePath } from "@/lib/content";
import { DestinationCard } from "@/components/DestinationCard";

export const metadata: Metadata = {
  title: "Travel guides",
  description: "Destination guides by region, country and city.",
  alternates: { canonical: "/guides" },
};

export default function GuidesIndex() {
  const regions = destinations.filter((d) => d.level === "world-region");
  return (
    <div className="space-y-10">
      <h1 className="text-4xl">Travel guides</h1>
      {regions.map((r) => (
        <section key={r.slug} className="space-y-6">
          <h2 className="text-3xl">
            <Link href={guidePath(r)} className="hover:text-sea">
              {r.name}
            </Link>
          </h2>
          {children(r).map((country) => (
            <div key={country.slug} className="space-y-3">
              <h3 className="text-xl">
                <Link href={guidePath(country)} className="hover:text-sea">
                  {country.name}
                </Link>
              </h3>
              <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
                {children(country).map((c) => (
                  <DestinationCard key={c.slug} d={c} />
                ))}
              </div>
            </div>
          ))}
        </section>
      ))}
    </div>
  );
}
