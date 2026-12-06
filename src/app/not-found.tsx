import Link from "next/link";
import { button, buttonQuiet, title } from "@/components/kit";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-[34rem] pt-12 pb-16 sm:pt-20">
      <h1 className={title}>We can&apos;t find that page.</h1>
      <p className="mt-4 text-[1.125rem] leading-relaxed">The link may be old, or the guide may have moved. Every guide we have is on one page.</p>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Link href="/guides" className={button}>
          Browse all guides
        </Link>
        <Link href="/" className={buttonQuiet}>
          Back to the start
        </Link>
      </div>
    </div>
  );
}
