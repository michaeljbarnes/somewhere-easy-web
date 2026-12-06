import type { Destination } from "@/lib/types";
import { ancestry } from "@/lib/content";
import { licenseUrl, photoUrl, widthsFor } from "@/lib/photos";
import { SITE_URL } from "@/lib/site";
import { DAY_NAMES } from "./hours";
import { listingPath } from "./paths";
import { priceSigns } from "./taxonomy";
import type { Listing } from "./types";

// Structured data for a listing page. It only says what the page says: no
// ratings, no reviews, no invented dates. Events carry their yearly schedule,
// never a made-up start date.

const FOOD_TYPES: Record<string, string> = { cafe: "CafeOrCoffeeShop", bar: "BarOrPub", pub: "BarOrPub", sweets: "FoodEstablishment", market: "FoodEstablishment" };
const STAY_TYPES: Record<string, string> = { hotel: "Hotel", hostel: "Hostel", guesthouse: "BedAndBreakfast" };

/** schema.org's type for a listing: TouristAttraction, Restaurant (or a closer kind of food place), LodgingBusiness (or a closer kind) or Event. */
export function schemaType(l: Listing): string {
  if (l.category === "events") return "Event";
  if (l.category === "food") return FOOD_TYPES[l.type] ?? "Restaurant";
  if (l.category === "where-to-stay") return STAY_TYPES[l.type] ?? "LodgingBusiness";
  return "TouristAttraction";
}

export function listingJsonLd(l: Listing, d: Destination, symbol: string): Record<string, unknown> {
  const url = `${SITE_URL}${listingPath(l)}`;
  const country = ancestry(d).find((x) => x.level === "country")?.name;
  const [lng, lat] = l.position.coordinates;
  const address = { "@type": "PostalAddress", ...(l.address ? { streetAddress: l.address } : {}), addressLocality: d.name, ...(country ? { addressCountry: country } : {}) };
  const geo = l.positionApprox ? {} : { geo: { "@type": "GeoCoordinates", latitude: lat, longitude: lng } };
  const widths = l.photo ? widthsFor(l.photo, 1280) : [];
  const image = l.photo
    ? {
        image: {
          "@type": "ImageObject",
          contentUrl: photoUrl(l.photo, widths[widths.length - 1]),
          creditText: l.photo.by,
          license: licenseUrl(l.photo.license),
          acquireLicensePage: l.photo.href,
        },
      }
    : {};
  const sameAs = l.links.filter((x) => x.kind !== "booking").map((x) => x.url);
  const base = { "@context": "https://schema.org", "@type": schemaType(l), name: l.name, ...(l.localName ? { alternateName: l.localName } : {}), description: l.short, url, ...image, ...(sameAs.length ? { sameAs } : {}) };

  if (l.category === "events") {
    const when = l.when;
    return {
      ...base,
      location: { "@type": "Place", name: l.venue ?? d.name, address, ...geo },
      ...(when
        ? {
            eventSchedule: {
              "@type": "Schedule",
              repeatFrequency: "P1Y",
              byMonth: when.months,
              ...(when.fixed && !when.fixed.endDay ? { byMonthDay: when.fixed.day } : {}),
              description: when.rule,
            },
          }
        : {}),
      isAccessibleForFree: l.priceLevel === 0,
    };
  }

  const hours =
    l.hours?.kind === "weekly"
      ? {
          openingHoursSpecification: l.hours.week.flatMap((spans, day) => spans.map(([opens, closes]) => ({ "@type": "OpeningHoursSpecification", dayOfWeek: `https://schema.org/${DAY_NAMES[day]}`, opens, closes }))),
        }
      : {};
  return {
    ...base,
    address,
    ...geo,
    ...hours,
    ...(l.category === "things-to-do" ? { isAccessibleForFree: l.priceLevel === 0 } : {}),
    ...(l.category !== "things-to-do" && l.priceLevel > 0 ? { priceRange: priceSigns(l.priceLevel, symbol) } : {}),
  };
}
