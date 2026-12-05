"use client";

import Link from "next/link";
import { easeWord } from "../../_shared/data";
import { AirportSelect, flightInfo, useHome, type FlightTarget } from "../../_shared/prefs";
import { Line, LineBadge, lineStyle, link, mono, Stop } from "./line";

export interface HomeStop {
  slug: string;
  name: string;
  where: string;
  href: string;
  full: boolean;
  ease?: number;
  days?: string;
  summary: string;
  target: FlightTarget;
}

/** Every place on one line out of the traveler's own airport, nearest first. */
export function HomeLine({ stops }: { stops: HomeStop[] }) {
  const home = useHome();
  const sorted = stops.map((s) => ({ s, f: flightInfo(home, s.target) })).sort((a, b) => a.f.hours - b.f.hours);
  return (
    <Line label={`Places by flight time from ${home.city}`}>
      <Stop first mark="terminal">
        <p className={`${mono} text-t-muted`}>You start here</p>
        <AirportSelect className="mt-1 max-w-full border-2 border-t-ink bg-t-bg px-2 py-2 text-[1.2rem] font-extrabold" />
        <p className="mt-2 text-[15px] text-t-muted">Pick your airport and the line redraws, nearest stop first.</p>
      </Stop>
      {sorted.map(({ s, f }, i) => (
        <Stop key={s.slug} last={i === sorted.length - 1} dashed={!s.full} mark={s.full ? "major" : "stop"}>
          <p className={`${mono} text-t-muted`}>
            {f.time}
            {f.how ? ` · ${f.how}` : ""}
          </p>
          <h3 className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[1.6rem] leading-tight font-extrabold tracking-[-0.02em]">
            <Link href={s.href} className={link}>
              {s.name}
            </Link>
            {s.full && (
              <span style={lineStyle(s.slug)}>
                <LineBadge>Full guide</LineBadge>
              </span>
            )}
          </h3>
          <p className="font-t-mono text-xs text-t-muted">
            {s.where}
            {s.full && s.ease !== undefined ? ` · Ease ${s.ease}/5, ${easeWord(s.ease).toLowerCase()} · ${s.days} days` : " · Guide on the way"}
          </p>
          {s.full && <p className="mt-1 max-w-[38rem] text-[16px]">{s.summary}</p>}
        </Stop>
      ))}
    </Line>
  );
}
