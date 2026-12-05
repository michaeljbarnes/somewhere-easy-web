"use client";

import { usePathname } from "next/navigation";

/**
 * Live pages get the site header, footer and page width. The design directions
 * under /concepts bring their own chrome, so they render bare.
 */
export function SiteShell({ top, bottom, children }: { top: React.ReactNode; bottom: React.ReactNode; children: React.ReactNode }) {
  const path = usePathname();
  if (path === "/concepts" || path.startsWith("/concepts/")) return <>{children}</>;
  return (
    <>
      {top}
      <main className="mx-auto max-w-6xl px-4 pt-6 pb-24">{children}</main>
      {bottom}
    </>
  );
}
