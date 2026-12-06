// Suggested walks, as an ordered list of listings. The guide's own day plans
// (each city's itinerary) become routes too; those are built in
// src/lib/listings/data.ts from the itinerary. A route is drawn as straight
// lines between its stops: it shows the order, not the streets to take.
// SAMPLE CONTENT, like the listings.

export interface RouteSeed {
  slug: string;
  name: string;
  summary: string;
  /** "<category>/<slug>" of each stop, in order. A stop that is not in the listings is left out. */
  stops: string[];
}

export const WALKS: Record<string, RouteSeed[]> = {
  rome: [
    {
      slug: "fountains-and-squares",
      name: "Fountains and squares",
      summary: "The classic walk across the old center, from the market square to the Spanish Steps. Best early in the morning or after dinner.",
      stops: ["things-to-do/campo-de-fiori", "things-to-do/piazza-navona", "things-to-do/pantheon", "things-to-do/trevi", "things-to-do/spanish-steps"],
    },
    {
      slug: "aventine-to-testaccio",
      name: "The Aventine to Testaccio",
      summary: "A quiet hill with a garden view over the city, then down to the market neighborhood for lunch.",
      stops: ["things-to-do/circus-maximus", "things-to-do/orange-garden", "things-to-do/aventine-keyhole", "things-to-do/protestant-cemetery", "things-to-do/testaccio-market"],
    },
  ],
  london: [
    {
      slug: "south-bank",
      name: "Along the South Bank",
      summary: "The river walk from Westminster to Tower Bridge, with a museum, a market and a theater on the way.",
      stops: ["things-to-do/south-bank-walk", "things-to-do/london-eye", "things-to-do/tate-modern", "things-to-do/shakespeares-globe", "things-to-do/borough-market", "things-to-do/tower-bridge"],
    },
    {
      slug: "royal-parks",
      name: "Palace and parks",
      summary: "From Parliament past the palace and across the parks to the museums of South Kensington.",
      stops: ["things-to-do/westminster-abbey", "things-to-do/st-jamess-park", "things-to-do/buckingham-palace", "things-to-do/hyde-park", "things-to-do/v-and-a"],
    },
  ],
};
