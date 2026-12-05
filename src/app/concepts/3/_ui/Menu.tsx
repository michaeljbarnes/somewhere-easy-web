"use client";

import Link from "next/link";
import { useRef } from "react";

/**
 * The main links on a phone: one word in the header that opens the list, so
 * the photograph starts right under the name. It closes when you pick a page.
 */
export function Menu({ items, className = "" }: { items: { label: string; href: string }[]; className?: string }) {
  const ref = useRef<HTMLDetailsElement>(null);
  return (
    <details ref={ref} className={className}>
      <summary className="cursor-pointer list-none py-3 pl-4 text-[11.5px] leading-snug font-medium tracking-[0.2em] uppercase [&::-webkit-details-marker]:hidden">Menu</summary>
      <nav aria-label="Main" className="absolute inset-x-0 top-full z-20 border-y border-p-seam bg-p-night">
        <ul className="mx-auto w-full max-w-[76rem] px-5 py-2 text-[12.5px] leading-snug font-medium tracking-[0.2em] uppercase">
          {items.map((n) => (
            <li key={n.href} className="border-b border-p-seam last:border-b-0">
              <Link href={n.href} onClick={() => ref.current?.removeAttribute("open")} className="block py-3.5 hover:text-p-brass">
                {n.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </details>
  );
}
