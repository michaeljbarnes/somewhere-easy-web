"use client";

import { useEffect, useState } from "react";
import { isOpenAt, todayText } from "@/lib/listings/hours";
import type { Hours } from "@/lib/listings/types";

/**
 * Whether a place is open right now, worked out in the reader's browser so the
 * page itself can be built ahead of time. It says nothing until it knows.
 */
export function OpenNow({ hours, timeZone, city }: { hours: Hours; timeZone: string; city: string }) {
  const [line, setLine] = useState("");
  useEffect(() => {
    const now = new Date();
    const open = isOpenAt(hours, now, timeZone);
    if (open === undefined) return;
    const today = todayText(hours, now, timeZone);
    setLine(hours.kind === "always" ? "Open at all hours." : `${open ? "Open now" : "Closed now"}. ${today}, ${city} time.`);
  }, [hours, timeZone, city]);
  return (
    <p role="status" className="text-[1.0625rem] leading-snug font-bold">
      {line}
    </p>
  );
}
