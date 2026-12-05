"use client";

import { useRef, type ReactNode } from "react";

/**
 * A row of pictures to swipe. It scrolls inside itself, never the page, and
 * the two buttons move it along for anyone who isn't swiping.
 */
export function Rail({ label, children }: { label: string; children: ReactNode }) {
  const ref = useRef<HTMLUListElement>(null);
  const move = (dir: 1 | -1) => {
    const el = ref.current;
    if (el) el.scrollBy({ left: dir * Math.max(240, el.clientWidth * 0.8) });
  };
  const button = "grid size-11 place-items-center border border-p-mist text-[1.125rem] leading-none hover:bg-p-bone hover:text-p-night";
  return (
    <div>
      <ul ref={ref} aria-label={label} className="p-rail -mx-5 scroll-px-5 gap-3 px-5 pb-4 sm:-mx-8 sm:scroll-px-8 sm:gap-5 sm:px-8">
        {children}
      </ul>
      <div className="mt-2 flex justify-end gap-2">
        <button type="button" onClick={() => move(-1)} className={button}>
          <span className="sr-only">Earlier pictures in {label}</span>
          <span aria-hidden>←</span>
        </button>
        <button type="button" onClick={() => move(1)} className={button}>
          <span className="sr-only">More pictures in {label}</span>
          <span aria-hidden>→</span>
        </button>
      </div>
    </div>
  );
}
