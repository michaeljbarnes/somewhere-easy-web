import type { Metadata } from "next";
import "./globals.css";
import { Footer, Header, SampleBanner } from "@/components/Chrome";
import { PrefsProvider } from "@/components/Prefs";
import { SiteShell } from "@/components/SiteShell";
import { SITE_NAME, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${SITE_NAME}: calm, clear travel guides`, template: `%s | ${SITE_NAME}` },
  description: "Travel guides that help you decide where to go, when, and how to make it easy.",
  openGraph: { siteName: SITE_NAME, type: "website" },
  // Preview build: keep search engines out until content is fact checked.
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-paper">
        <PrefsProvider>
          <SiteShell
            top={
              <>
                <SampleBanner />
                <Header />
              </>
            }
            bottom={<Footer />}
          >
            {children}
          </SiteShell>
        </PrefsProvider>
      </body>
    </html>
  );
}
