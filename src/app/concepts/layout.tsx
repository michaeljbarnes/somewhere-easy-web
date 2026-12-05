import type { Metadata } from "next";
import "./concepts.css";

const GOOGLE_FONTS_HREF =
  "https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@600;700&family=DM+Sans:wght@400;500;600;700&family=Inter:wght@400;500;600&family=Lora:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap";

export const metadata: Metadata = {
  title: { default: "Design Concepts | Somewhere Easy", template: "%s | Somewhere Easy" },
  robots: { index: false, follow: false },
};

export default function ConceptsRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      <link rel="stylesheet" href={GOOGLE_FONTS_HREF} precedence="default" />
      {children}
    </>
  );
}
