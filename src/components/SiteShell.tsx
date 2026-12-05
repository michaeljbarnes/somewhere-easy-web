"use client";

import { usePathname } from "next/navigation";
import { Footer, Header, SampleBanner } from "./Chrome";

export function SiteShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  if (pathname?.startsWith("/concepts")) {
    return <>{children}</>;
  }
  return (
    <>
      <SampleBanner />
      <Header />
      <main className="mx-auto max-w-6xl px-4 pt-6 pb-24">{children}</main>
      <Footer />
    </>
  );
}
