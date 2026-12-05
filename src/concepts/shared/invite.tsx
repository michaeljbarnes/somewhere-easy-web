import Link from "next/link";

export function Invite({ href, place }: { href: string; place: string }) {
  return (
    <aside className="mt-12 border-t border-line pt-8">
      <p className="text-xs tracking-[0.18em] text-muted uppercase">If you want the bookings handled</p>
      <h2 className="mt-2 max-w-xl text-3xl">Want us to plan {place} for you?</h2>
      <p className="mt-3 max-w-xl text-lg leading-relaxed">
        Tell us who is coming and roughly when. We'll line up the tickets and a neighborhood, and the first chat on this device is free.
      </p>
      <Link href={href} className="mt-5 inline-block bg-sea px-5 py-3 text-sm font-medium text-white">
        Chat with us about {place}
      </Link>
    </aside>
  );
}
