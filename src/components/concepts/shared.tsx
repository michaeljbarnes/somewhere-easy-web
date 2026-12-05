import { getDestination, placesFor, MONTH_NAMES, MONTH_LONG } from "@/lib/content";
import { summarize } from "@/lib/ratings";

export const rome = getDestination("rome")!;
export const london = getDestination("london")!;
export const italy = getDestination("italy")!;
export const romePlaces = placesFor("rome");
export const londonPlaces = placesFor("london");
export const romeRating = summarize(rome);
export const londonRating = summarize(london);
export { MONTH_NAMES, MONTH_LONG };

const u = (id: string, w = 1600) => `https://images.unsplash.com/photo-${id}?q=80&w=${w}&auto=format&fit=crop`;
export const PHOTOS = {
  romeHero: { src: u("1552832230-c0197dd311b5"), alt: "The Colosseum in warm late-afternoon light, Rome", credit: "Unsplash" },
  romeDome: { src: u("1531572753322-ad063cecc140"), alt: "St Peter’s dome above Rome’s rooftops at dusk", credit: "Unsplash" },
  romeStreet: { src: u("1525874684015-58379d421a52"), alt: "A quiet cobbled street in Rome with shutters and scooters", credit: "Unsplash" },
  pasta: { src: u("1551183053-bf91a1d81141"), alt: "A bowl of fresh pasta being served", credit: "Unsplash" },
  london: { src: u("1513635269975-59663e0ac1ad"), alt: "The Thames and the Houses of Parliament, London", credit: "Unsplash" },
  londonStreet: { src: u("1486299267070-83823f5448dd"), alt: "A red double-decker bus on a London street", credit: "Unsplash" },
  venice: { src: u("1523906834658-6e24ef2386f9"), alt: "A canal in Venice with gondolas and pastel houses", credit: "Unsplash" },
  florence: { src: u("1543429776-2782fc8e1acd"), alt: "Florence cathedral and rooftops from above", credit: "Unsplash" },
  italyCoast: { src: u("1516483638261-f4dbaf036963"), alt: "A hillside village on the Italian coast", credit: "Unsplash" },
  romeWalk: { src: u("1533676802871-eca1ae998cd5"), alt: "Travelers walking through an old Italian town", credit: "Unsplash" },
};

export type Photo = (typeof PHOTOS)[keyof typeof PHOTOS];

export function PhotoImg({ photo, className = "", ratio = "aspect-[16/10]" }: { photo: Photo; className?: string; ratio?: string }) {
  return (
    <figure className={className}>
      <img src={photo.src} alt={photo.alt} loading="lazy" className={`w-full object-cover ${ratio}`} />
      <figcaption className="mt-1.5 text-[11px] tracking-wide opacity-60">Photo: {photo.credit} · sample imagery</figcaption>
    </figure>
  );
}

export const CROWD_WORD = ["", "very quiet", "quiet", "moderate", "busy", "very busy"];
export const PRICE_WORD = ["", "lowest prices", "low prices", "mid prices", "high prices", "highest prices"];

export function SampleLine() {
  return <p className="text-xs leading-relaxed opacity-60">Sample guide — words, prices and reviews are placeholders for design until fact-checked and reviewed. Photos are sample imagery via Unsplash.</p>;
}

export function midTotal(d: typeof rome) {
  const mid = d.budget?.find((b) => b.tier === "Mid");
  return mid ? mid.stay + mid.food + mid.transport + mid.activities : null;
}
