import Link from "next/link";
import { getDestination, placesFor, MONTH_NAMES } from "@/lib/content";
import { summarize } from "@/lib/ratings";

export const rome = getDestination("rome")!;
export const london = getDestination("london")!;
export const italy = getDestination("italy")!;
export const romePlaces = placesFor("rome");
export const londonPlaces = placesFor("london");
export const romeRating = summarize(rome);
export const londonRating = summarize(london);
export { MONTH_NAMES };

export function Dots({ value, max = 5, label }: { value: number; max?: number; label: string }) {
  return (
    <span className="inline-flex items-center gap-1" role="img" aria-label={`${label}: ${value} out of ${max}`}>
      {Array.from({ length: max }).map((_, i) => (
        <span key={i} aria-hidden className={`h-2.5 w-2.5 rounded-full ${i < Math.round(value) ? "bg-current" : "bg-current opacity-20"}`} />
      ))}
    </span>
  );
}

export function SampleNote({ dark = false }: { dark?: boolean }) {
  return (
    <p className={`text-xs leading-relaxed ${dark ? "text-white/70" : "opacity-70"}`}>
      Sample guide — prices, hours and reviews are placeholders for design, not facts to book from. Checked {rome.lastVerified}.
    </p>
  );
}

export function midBudget(d: typeof rome) {
  const mid = d.budget?.find((b) => b.tier === "Mid");
  if (!mid) return null;
  const total = mid.stay + mid.food + mid.transport + mid.activities;
  return { ...mid, total };
}

export function bestMonthIdx(d: typeof rome) {
  if (!d.months) return 9;
  return d.months.reduce((best, m, i) => (m.rating > d.months![best].rating ? i : best), 0);
}

export function ConceptIndexCard({
  n, name, thesis, href, className, children,
}: { n: string; name: string; thesis: string; href: string; className: string; children: React.ReactNode }) {
  return (
    <Link href={href} className={`group block rounded-3xl p-6 focus:outline-none focus-visible:ring-4 focus-visible:ring-offset-2 sm:p-8 ${className}`}>
      <p className="font-mono text-xs tracking-[0.25em] uppercase opacity-70">Direction {n}</p>
      <h2 className="mt-3 text-3xl leading-tight font-bold sm:text-4xl">{name}</h2>
      <p className="mt-3 max-w-md text-base leading-relaxed opacity-90">{thesis}</p>
      <div className="mt-6">{children}</div>
      <span className="mt-6 inline-block font-semibold underline underline-offset-4 group-hover:no-underline">Enter this direction →</span>
    </Link>
  );
}
