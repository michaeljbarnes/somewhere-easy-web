import type { Destination } from "@/lib/types";

// SAMPLE CONTENT: drafted for the first build. Every figure needs the
// fact check and Riva advisor review before this guide is published.
export const rome: Destination = {
  slug: "rome",
  name: "Rome",
  level: "city",
  parent: "italy",
  coordinates: { lat: 41.9028, lng: 12.4964 },
  currency: "EUR",
  summary:
    "Three thousand years of history you can walk through in a long weekend, with some of the best everyday food in Europe in between.",
  whyGo: [
    "The Colosseum, the Vatican and the Pantheon are all in one walkable city",
    "Eating well is easy and affordable, from pizza al taglio to long Sunday lunches",
    "Piazza life: evenings are spent outside, and the city is made for it",
  ],
  goodFor: ["couple", "first-trip-abroad", "teens", "friends", "solo"],
  notFor: ["limited-mobility"],
  notForNote:
    "Cobblestones, steep steps and patchy step-free access make Rome hard work with a wheelchair or stroller.",
  ease: {
    overall: 3,
    arrival: [4, "Train from Fiumicino to Termini in about 32 minutes"],
    gettingAround: [3, "Very walkable center, but buses are slow and the metro skips the historic core"],
    language: [4, "English is common anywhere visitors go"],
    safety: [4, "Generally safe; pickpockets work crowded sights and buses"],
    accessibility: [2, "Cobblestones, steps and older buildings"],
    planning: [3, "Book the Colosseum, Vatican and Borghese ahead"],
  },
  travelerFit: {
    solo: 4,
    couple: 5,
    "young-kids": 3,
    teens: 4,
    friends: 5,
    "limited-mobility": 2,
    "first-trip-abroad": 5,
    luxury: 4,
    budget: 3,
  },
  months: [
    { rating: 3, highC: 12, lowC: 3, rainDays: 7, crowds: 2, prices: 1, note: "Quiet and cheap; short days" },
    { rating: 3, highC: 13, lowC: 4, rainDays: 7, crowds: 2, prices: 1 },
    { rating: 4, highC: 16, lowC: 6, rainDays: 7, crowds: 3, prices: 2 },
    { rating: 5, highC: 19, lowC: 8, rainDays: 8, crowds: 4, prices: 4, note: "Easter week is very busy" },
    { rating: 5, highC: 23, lowC: 12, rainDays: 5, crowds: 4, prices: 4 },
    { rating: 4, highC: 28, lowC: 16, rainDays: 3, crowds: 5, prices: 5 },
    { rating: 2, highC: 31, lowC: 18, rainDays: 2, crowds: 5, prices: 5, note: "Hot; plan sights for mornings" },
    { rating: 2, highC: 31, lowC: 18, rainDays: 3, crowds: 4, prices: 4, note: "Hot; many locals away mid-month" },
    { rating: 4, highC: 27, lowC: 16, rainDays: 5, crowds: 4, prices: 4 },
    { rating: 5, highC: 22, lowC: 12, rainDays: 8, crowds: 3, prices: 3, note: "Warm days, thinner crowds" },
    { rating: 3, highC: 16, lowC: 7, rainDays: 9, crowds: 2, prices: 2 },
    { rating: 3, highC: 13, lowC: 4, rainDays: 8, crowds: 3, prices: 3, note: "Christmas markets and lights" },
  ],
  daysNeeded: "3 to 4",
  budget: [
    { tier: "Budget", stay: 45, food: 30, transport: 7, activities: 15 },
    { tier: "Mid", stay: 120, food: 60, transport: 10, activities: 30 },
    { tier: "Upscale", stay: 260, food: 100, transport: 30, activities: 60 },
    { tier: "Luxury", stay: 650, food: 200, transport: 80, activities: 150 },
  ],
  everydayPrices: [
    { item: "Espresso at the bar", price: 1.3 },
    { item: "Pizza al taglio slice", price: 4 },
    { item: "Trattoria dinner, one person", price: 35 },
    { item: "Glass of house wine", price: 6 },
    { item: "Single bus or metro ticket", price: 1.5 },
    { item: "Colosseum combined ticket", price: 18 },
  ],
  gettingThere: {
    airports: [
      { code: "FCO", name: "Fiumicino (Leonardo da Vinci)", lat: 41.8003, lng: 12.2389 },
      { code: "CIA", name: "Ciampino", lat: 41.7994, lng: 12.5949 },
    ],
    directFrom: { JFK: 9, EWR: 9, ATL: 10, ORD: 9.5, MIA: 10, BOS: 8.5, DFW: 10.5, LAX: 13 },
    transfers: [
      { option: "Leonardo Express train to Termini", minutes: 32, cost: "about 14 EUR", notes: "Every 15 to 30 minutes" },
      { option: "Regional train FL1 to Trastevere or Tiburtina", minutes: 45, cost: "about 8 EUR", notes: "Cheaper; good for Trastevere" },
      { option: "Taxi, fixed fare to the historic center", minutes: 45, cost: "about 55 EUR", notes: "Use the official white taxi rank" },
    ],
    entryRules: {
      summary:
        "US citizens can visit the Schengen area visa-free for up to 90 days in any 180. Your passport should be valid at least three months past your departure date. The EU Entry/Exit System records fingerprints and a photo at the border, and the ETIAS pre-travel authorization is due to start after it. Check the official page before you fly.",
      url: "https://travel.state.gov/content/travel/en/international-travel/International-Travel-Country-Information-Pages/Italy.html",
      asOf: "2026-12-04",
    },
  },
  gettingAround: {
    walkability: 4,
    summary:
      "Walk. The historic center is compact, and most sights are 15 to 30 minutes apart on foot. Use the metro for the Vatican and Termini, taxis or ride-hail at night.",
    car: "Do not rent a car for Rome. Most of the center is a restricted traffic zone with heavy fines.",
    passes: "The Roma Pass bundles transit with one or two museums; it only pays off if you use both.",
  },
  neighborhoods: [
    { name: "Centro Storico", vibe: "The postcard: Pantheon, Navona, Trevi", bestFor: ["first-trip-abroad", "couple"], priceLevel: 4, pros: "Walk to almost everything", cons: "Crowded, pricey, noisy at night" },
    { name: "Monti", vibe: "Village feel near the Colosseum, wine bars and boutiques", bestFor: ["couple", "solo", "friends"], priceLevel: 3, pros: "Central, local, great food", cons: "Hilly side streets" },
    { name: "Trastevere", vibe: "Ivy, cobbles and trattorias across the river", bestFor: ["friends", "couple"], priceLevel: 3, pros: "Best evening atmosphere", cons: "Loud late; no metro" },
    { name: "Prati", vibe: "Calm, elegant streets by the Vatican", bestFor: ["young-kids", "teens", "limited-mobility"], priceLevel: 3, pros: "Quieter, flatter, good metro", cons: "Less charm after dark" },
    { name: "Testaccio", vibe: "Working Roman neighborhood famous for food", bestFor: ["budget", "solo"], priceLevel: 2, pros: "Real Roman cooking, good value", cons: "Farther from the big sights" },
    { name: "Termini and Esquilino", vibe: "Around the main station", bestFor: ["budget"], priceLevel: 2, pros: "Cheap and well connected", cons: "Grittier, less pleasant at night" },
  ],
  itineraries: [
    {
      days: 3,
      plan: [
        { title: "Ancient Rome", placeIds: ["rome-colosseum", "rome-monti-walk"], notes: "Colosseum and Forum in the morning, Monti for lunch and the evening" },
        { title: "The Vatican and the center", placeIds: ["rome-vatican-museums", "rome-st-peters", "rome-pantheon", "rome-piazza-navona"], notes: "Vatican at opening, then walk back across the river" },
        { title: "Gallery, fountains and Trastevere", placeIds: ["rome-borghese", "rome-trevi", "rome-trastevere-evening"], notes: "Borghese needs a timed ticket; end with dinner in Trastevere" },
      ],
    },
  ],
  dayTrips: [
    { destination: "florence", travelTime: "1h 30m", how: "High-speed train from Termini" },
    { destination: "Ostia Antica", travelTime: "40m", how: "Local train; a quieter Pompeii" },
    { destination: "Tivoli (Villa d'Este)", travelTime: "1h", how: "Train or bus" },
  ],
  events: [
    { name: "Holy Week and Easter", month: 4, description: "Papal services and very busy streets; date moves with Easter" },
    { name: "Natale di Roma (Rome's birthday)", month: 4, description: "April 21: parades and reenactments around the Circus Maximus" },
    { name: "Estate Romana", month: 7, description: "Summer festival of open-air concerts and cinema, June to September" },
    { name: "Festa de' Noantri", month: 7, description: "Trastevere's neighborhood festival in late July" },
    { name: "Rome Film Fest", month: 10, description: "October, at the Auditorium Parco della Musica" },
    { name: "Christmas in Piazza Navona", month: 12, description: "Christmas market and nativity scenes across the city" },
  ],
  food: {
    dishes: [
      { name: "Cacio e pepe", note: "Pecorino and black pepper; the Roman classic" },
      { name: "Carbonara", note: "Egg, guanciale, pecorino; never cream" },
      { name: "Supplì", note: "Fried rice ball with mozzarella; the best snack in town" },
      { name: "Pizza al taglio", note: "Pizza by the slice, sold by weight" },
      { name: "Carciofi alla romana", note: "Braised artichokes, best in spring" },
    ],
    tips: "Lunch runs 1 to 3 pm and dinner rarely starts before 8. A coperto (cover charge) of 2 to 3 EUR is normal. Coffee is cheapest standing at the bar.",
  },
  practical: {
    languages: "Italian; English widely spoken in tourist areas",
    plugs: "Type C, F and L, 230 V",
    tipping: "Not expected. Round up or leave a few euros for great service.",
    emergency: "112 for all emergencies",
    safetyNotes: "Watch bags on bus 64, at Termini and around the Trevi Fountain.",
    scams: "Friendship bracelets, petition clipboards and unofficial taxis at the airport.",
    accessibility: "Major museums are accessible, but streets are cobbled and many metro stations lack lifts.",
    tapWater: "Safe; refill free at the nasoni drinking fountains.",
  },
  advisory: {
    level: 2,
    summary: "Exercise increased caution due to terrorism.",
    url: "https://travel.state.gov/content/travel/en/traveladvisories/traveladvisories/italy-travel-advisory.html",
    asOf: "2026-12-04",
  },
  expertReviews: [
    {
      expert: "Sample expert A",
      role: "Guidebook author (placeholder)",
      kind: "estimated",
      summary: "Calls Rome the best first city in Europe, but warns that summer heat and lines can wear you down.",
      scores: { overall: 4.7, atmosphere: 5, thingsToDo: 5, food: 4.5, ease: 3, crowds: 2.5 },
      date: "2026-05-10",
    },
    {
      expert: "Sample Riva advisor",
      role: "Riva travel advisor (Riva sells trips here)",
      kind: "claimed",
      summary: "Recommends October and a base in Monti; says pre-booked Vatican entry saves half a day.",
      scores: { overall: 4.6, atmosphere: 5, food: 5, value: 4, ease: 3, safety: 4 },
      date: "2026-10-02",
    },
  ],
  travelerReviews: [
    { author: "Sample traveler", month: "2026-10", travelerType: "couple", tripDays: 4, verified: true, wouldReturn: true, text: "Walked everywhere and ate better than anywhere we've been.", scores: { overall: 5, atmosphere: 5, food: 5, ease: 4, crowds: 3, value: 4 } },
    { author: "Sample traveler", month: "2026-07", travelerType: "young-kids", tripDays: 5, verified: true, wouldReturn: false, text: "Too hot in July with a stroller. Mornings were great, afternoons were rough.", scores: { overall: 3, atmosphere: 4, ease: 2, weather: 2, crowds: 2 } },
    { author: "Sample traveler", month: "2026-04", travelerType: "first-trip-abroad", tripDays: 3, verified: false, wouldReturn: true, text: "Booking the Colosseum early was the best tip we got.", scores: { overall: 5, thingsToDo: 5, ease: 4, friendliness: 4 } },
  ],
  lastVerified: "2026-12-04",
};
