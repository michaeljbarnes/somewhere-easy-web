import { Footer, Header, SampleBanner } from "@/components/Chrome";

/** Live site chrome. Concept routes live outside this group so they can use their own shells. */
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SampleBanner />
      <Header />
      <main className="mx-auto max-w-6xl px-4 pt-6 pb-24">{children}</main>
      <Footer />
    </>
  );
}
