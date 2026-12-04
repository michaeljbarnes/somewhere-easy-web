import type { Destination } from "@/lib/types";

// SAMPLE CONTENT: needs fact check and Riva advisor review before publishing.
export const london: Destination = {
  slug: "london",
  name: "London",
  level: "city",
  parent: "united-kingdom",
  coordinates: { lat: 51.5072, lng: -0.1276 },
  currency: "GBP",
  summary:
    "The easiest big-city trip abroad for Americans: English-speaking, direct flights from most hubs, world-class free museums and transit you use with a tap of your card.",
  whyGo: [
    "Many of the world's best museums are free",
    "Theatre, history and royal sights on every corner",
    "A perfect first stop, with Paris and Edinburgh a train ride away",
  ],
  goodFor: ["first-trip-abroad", "couple", "young-kids", "teens", "solo"],
  notFor: ["budget"],
  notForNote: "Hotels are expensive, especially in summer, and it's rarely a sunshine trip.",
  ease: {
    overall: 4,
    arrival: [5, "Heathrow Express about 15 minutes to Paddington; Elizabeth line to central in about 35"],
    gettingAround: [4, "Tap a contactless card on Tube and bus with a daily fare cap"],
    language: [5, "English"],
    safety: [4, "Generally safe; pickpockets in crowded tourist areas"],
    accessibility: [3, "All buses are step-free, but many Tube stations are not"],
    planning: [4, "Book theatre and popular restaurants ahead; get your UK ETA before flying"],
  },
  travelerFit: { solo: 4, couple: 5, "young-kids": 5, teens: 5, friends: 4, "limited-mobility": 3, "first-trip-abroad": 5, luxury: 5, budget: 2 },
  months: [
    { rating: 2, highC: 8, lowC: 2, rainDays: 11, crowds: 2, prices: 1, note: "Cheapest hotels; grey and short days" },
    { rating: 2, highC: 9, lowC: 2, rainDays: 9, crowds: 2, prices: 1 },
    { rating: 3, highC: 12, lowC: 4, rainDays: 9, crowds: 3, prices: 2 },
    { rating: 4, highC: 15, lowC: 6, rainDays: 9, crowds: 3, prices: 3 },
    { rating: 5, highC: 18, lowC: 9, rainDays: 8, crowds: 4, prices: 4, note: "Long evenings, gardens in bloom" },
    { rating: 5, highC: 21, lowC: 12, rainDays: 8, crowds: 4, prices: 5 },
    { rating: 3, highC: 23, lowC: 14, rainDays: 7, crowds: 5, prices: 5, note: "Warmest and busiest; school holidays" },
    { rating: 3, highC: 23, lowC: 14, rainDays: 8, crowds: 5, prices: 5 },
    { rating: 4, highC: 20, lowC: 11, rainDays: 8, crowds: 3, prices: 4 },
    { rating: 4, highC: 16, lowC: 9, rainDays: 10, crowds: 3, prices: 3 },
    { rating: 3, highC: 11, lowC: 5, rainDays: 10, crowds: 3, prices: 3, note: "Christmas lights go up" },
    { rating: 3, highC: 9, lowC: 3, rainDays: 10, crowds: 4, prices: 4, note: "Festive and busy" },
  ],
  daysNeeded: "4 to 5",
  budget: [
    { tier: "Budget", stay: 60, food: 30, transport: 9, activities: 10 },
    { tier: "Mid", stay: 150, food: 60, transport: 12, activities: 30 },
    { tier: "Upscale", stay: 320, food: 110, transport: 30, activities: 70 },
    { tier: "Luxury", stay: 750, food: 220, transport: 90, activities: 150 },
  ],
  everydayPrices: [
    { item: "Flat white", price: 3.8 },
    { item: "Pub lunch", price: 18 },
    { item: "Pint of beer", price: 7 },
    { item: "Tube fare in Zone 1, contactless", price: 2.9 },
    { item: "West End theatre ticket, mid-range", price: 75 },
    { item: "Tower of London ticket", price: 35 },
  ],
  gettingThere: {
    airports: [
      { code: "LHR", name: "Heathrow", lat: 51.47, lng: -0.4543 },
      { code: "LGW", name: "Gatwick", lat: 51.1537, lng: -0.1821 },
    ],
    directFrom: { JFK: 7, EWR: 7, BOS: 6.5, IAD: 7.5, ORD: 8, ATL: 8.5, MIA: 9, DFW: 9.5, DEN: 9.5, SEA: 9.5, SFO: 10.5, LAX: 10.5 },
    transfers: [
      { option: "Heathrow Express to Paddington", minutes: 15, cost: "about 25 GBP", notes: "Fastest; cheaper booked ahead" },
      { option: "Elizabeth line to central London", minutes: 35, cost: "about 13 GBP", notes: "Best value; goes straight to Bond Street and Tottenham Court Road" },
      { option: "Piccadilly line (Tube)", minutes: 55, cost: "about 6 GBP", notes: "Cheapest; slow with luggage" },
    ],
    entryRules: {
      summary:
        "US and Canadian citizens need a UK Electronic Travel Authorisation (ETA) before flying. Apply on the official GOV.UK page or app; the fee went up in 2026.",
      url: "https://www.gov.uk/guidance/apply-for-an-electronic-travel-authorisation-eta",
      asOf: "2026-12-04",
    },
  },
  gettingAround: {
    walkability: 4,
    summary: "Tap a contactless card or phone on the Tube and buses; fares cap daily. Walk between neighboring sights in the center.",
    car: "Do not drive. The congestion charge, parking and traffic make it slower than transit.",
  },
  neighborhoods: [
    { name: "Covent Garden and the West End", vibe: "Theatres, restaurants and buzz", bestFor: ["first-trip-abroad", "couple"], priceLevel: 4, pros: "Central for everything", cons: "Crowded and noisy late" },
    { name: "South Bank", vibe: "River walks, Tate Modern, the London Eye", bestFor: ["couple", "young-kids"], priceLevel: 4, pros: "Scenic and walkable", cons: "Fewer budget hotels" },
    { name: "Bloomsbury", vibe: "Garden squares and the British Museum", bestFor: ["solo", "first-trip-abroad"], priceLevel: 3, pros: "Value for Zone 1, Elizabeth line", cons: "Quiet evenings" },
    { name: "South Kensington", vibe: "Three free museums and white stucco streets", bestFor: ["young-kids", "teens", "luxury"], priceLevel: 4, pros: "Best for families", cons: "Far from nightlife" },
    { name: "Shoreditch", vibe: "Street art, food halls and nightlife", bestFor: ["friends", "solo"], priceLevel: 3, pros: "Great food and bars", cons: "Away from classic sights" },
  ],
  itineraries: [
    {
      days: 3,
      plan: [
        { title: "Westminster and the river", placeIds: ["london-westminster-abbey", "london-south-bank-walk"], notes: "Abbey and Parliament, then walk the South Bank" },
        { title: "Museums and a show", placeIds: ["london-british-museum", "london-national-gallery", "london-west-end-show"] },
        { title: "Tower and markets", placeIds: ["london-tower", "london-borough-market", "london-tate-modern"] },
      ],
    },
  ],
  dayTrips: [
    { destination: "edinburgh", travelTime: "4h 20m", how: "Train from King's Cross (better as an overnight stop)" },
    { destination: "Oxford", travelTime: "1h", how: "Train from Paddington or Marylebone" },
    { destination: "paris", travelTime: "2h 20m", how: "Eurostar from St Pancras" },
  ],
  events: [
    { name: "Chelsea Flower Show", month: 5, description: "Late May; tickets sell out early" },
    { name: "Trooping the Colour", month: 6, description: "The King's official birthday parade" },
    { name: "Wimbledon", month: 7, description: "Late June into July; public ballot or the famous queue" },
    { name: "Notting Hill Carnival", month: 8, description: "August bank holiday weekend; huge street party" },
    { name: "Bonfire Night", month: 11, description: "November 5 fireworks across the city" },
    { name: "Christmas lights and Winter Wonderland", month: 12, description: "Hyde Park fair and lights on Oxford and Regent Streets" },
  ],
  food: {
    dishes: [
      { name: "Sunday roast", note: "Best in a proper pub" },
      { name: "Fish and chips", note: "Eat it from the paper" },
      { name: "Curry", note: "Some of the best Indian food outside India" },
      { name: "Afternoon tea", note: "Book ahead for the famous hotels" },
    ],
    tips: "Many restaurants add a 12.5% service charge; check the bill before tipping more.",
  },
  practical: {
    languages: "English",
    plugs: "Type G, 230 V",
    tipping: "10 to 12.5% if service isn't already on the bill; none in pubs.",
    emergency: "999 or 112",
    safetyNotes: "Phone snatching is common; keep your phone away from the curb.",
    scams: "Fake charity collectors and cup-and-ball games on Westminster Bridge.",
    accessibility: "All buses are step-free; check the TfL step-free Tube map.",
    tapWater: "Safe to drink.",
  },
  advisory: {
    level: 2,
    summary: "Exercise increased caution due to terrorism.",
    url: "https://travel.state.gov/content/travel/en/traveladvisories/traveladvisories/united-kingdom-travel-advisory.html",
    asOf: "2026-12-04",
  },
  expertReviews: [
    {
      expert: "Sample expert B",
      role: "Travel writer (placeholder)",
      kind: "estimated",
      summary: "The easiest first trip abroad; recommends free museums and one splurge show.",
      scores: { overall: 4.6, ease: 5, thingsToDo: 5, value: 3, food: 4 },
      date: "2026-06-01",
    },
  ],
  travelerReviews: [
    { author: "Sample traveler", month: "2026-05", travelerType: "young-kids", tripDays: 6, verified: true, wouldReturn: true, text: "The kids loved the Natural History Museum and it was free.", scores: { overall: 5, ease: 5, thingsToDo: 5, value: 3, weather: 4 } },
    { author: "Sample traveler", month: "2026-11", travelerType: "couple", tripDays: 4, verified: false, wouldReturn: true, text: "Grey but cosy; the pubs and theatre made it.", scores: { overall: 4, atmosphere: 4, food: 4, weather: 2, value: 3 } },
  ],
  lastVerified: "2026-12-04",
};
