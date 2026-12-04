import Link from "next/link";
import type { Destination } from "@/lib/types";
import { guidePath, isFullGuide } from "@/lib/content";
import { summarize } from "@/lib/ratings";
import { Stars } from "./Stars";
import { Pill } from "./Chrome";

export function DestinationCard({ d, rank, note }: { d: Destination; rank?: number; note?: string }) {
  const r = summarize(d);
  return (
    <Link
      href={guidePath(d)}
      className="group flex h-full flex-col gap-2 rounded-xl border border-line bg-card p-4 no-underline hover:border-sea"
    >
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-xl leading-snug text-ink group-hover:text-sea">
          {rank !== undefined && <span className="mr-2 font-serif text-sun">#{rank}</span>}
          {d.name}
        </h3>
        {r.overall !== null && (
          <span className="flex shrink-0 items-center gap-1 text-sm font-medium text-ink">
            {r.overall.toFixed(1)} <Stars value={r.overall} size="text-sm" />
          </span>
        )}
      </div>
      <p className="text-sm text-muted">{note ?? d.summary}</p>
      <div className="mt-auto pt-1">
        {isFullGuide(d) ? <Pill>Full guide</Pill> : d.level === "city" || d.level === "region" ? <Pill tone="plain">Guide coming soon</Pill> : null}
      </div>
    </Link>
  );
}
