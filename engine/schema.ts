import { z } from "zod";
import { TRAVELER_TYPES } from "../src/lib/types";

// The parts of a Destination the writer fills. Data feeds (weather, advisories,
// flights, prices) fill the rest, so the model never invents those numbers.

const traveler = z.enum(TRAVELER_TYPES);
const score = z.number().min(1).max(5);

export const GuideDraft = z.object({
  summary: z.string().describe("One or two sentences: what this place is and who it suits"),
  whyGo: z.array(z.string()).min(3).max(5),
  goodFor: z.array(traveler),
  notFor: z.array(traveler),
  notForNote: z.string().optional(),
  ease: z.object({
    overall: score,
    arrival: z.tuple([score, z.string()]),
    gettingAround: z.tuple([score, z.string()]),
    language: z.tuple([score, z.string()]),
    safety: z.tuple([score, z.string()]),
    accessibility: z.tuple([score, z.string()]),
    planning: z.tuple([score, z.string()]),
  }),
  travelerFit: z.record(traveler, score),
  daysNeeded: z.string(),
  monthNotes: z.array(z.string().nullable()).length(12).describe("Short note per month, January first, or null"),
  neighborhoods: z.array(
    z.object({
      name: z.string(),
      vibe: z.string(),
      bestFor: z.array(traveler),
      priceLevel: z.number().int().min(1).max(4),
      pros: z.string(),
      cons: z.string(),
    }),
  ),
  places: z.array(
    z.object({
      name: z.string(),
      neighborhood: z.string(),
      category: z.enum(["attraction", "museum", "park", "tour", "show", "restaurant", "cafe", "market", "neighborhood-walk"]),
      tier: z.enum(["must-see", "worth-it", "interest"]),
      description: z.string(),
      why: z.string(),
      priceLevel: z.number().int().min(0).max(4),
      timeNeeded: z.string(),
      bookAhead: z.string().optional(),
      kidFriendly: z.boolean(),
      rainyDay: z.boolean(),
      stepFree: z.boolean(),
    }),
  ),
  itinerary: z.array(z.object({ title: z.string(), places: z.array(z.string()), notes: z.string().optional() })),
  dayTrips: z.array(z.object({ destination: z.string(), travelTime: z.string(), how: z.string() })),
  events: z.array(z.object({ name: z.string(), month: z.number().int().min(1).max(12), description: z.string() })),
  food: z.object({ dishes: z.array(z.object({ name: z.string(), note: z.string() })), tips: z.string() }),
  gettingAround: z.object({ walkability: score, summary: z.string(), car: z.string(), passes: z.string().optional() }),
  practical: z.object({
    languages: z.string(),
    plugs: z.string(),
    tipping: z.string(),
    emergency: z.string(),
    safetyNotes: z.string(),
    scams: z.string(),
    accessibility: z.string(),
    tapWater: z.string(),
  }),
  needsFreshCheck: z.array(z.string()).describe("Claims an editor should verify before publishing"),
});
export type GuideDraft = z.infer<typeof GuideDraft>;

export const CheckResult = z.object({
  ok: z.boolean(),
  issues: z.array(
    z.object({
      field: z.string(),
      severity: z.enum(["fix", "verify", "style"]),
      issue: z.string(),
    }),
  ),
});
export type CheckResult = z.infer<typeof CheckResult>;
