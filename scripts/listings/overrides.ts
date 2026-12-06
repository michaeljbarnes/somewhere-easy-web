// Hand corrections to the open-data lookup, each with its reason.
//   osm:     use this OpenStreetMap element instead of matching by name
//   search:  look the place up in Nominatim with these words
//   noPhoto: do not use the Wikidata image (say why)
//   skip:    leave the listing out (say why)

export interface Override {
  osm?: string;
  search?: string;
  noPhoto?: string;
  skip?: string;
}

export const OVERRIDES: Record<string, Override> = {
  // Two or more OpenStreetMap entries had the same score; these are the ones whose name and street both match the listing.
  "rome/food/antico-forno-roscioli": { osm: "node/6920380585" },
  "rome/food/tazza-d-oro": { osm: "node/261859476" },
  "rome/food/pasticceria-boccione": { osm: "node/1987682661" },
  "rome/food/nuovo-mercato-esquilino": { osm: "way/97833535" },
  // OpenStreetMap has the family's wine shop around the corner, not the wine bar, so its hours would be the shop's.
  "rome/food/trimani-il-wine-bar": { skip: "only the wine shop next door is mapped" },
  // "Piazza San Pietro, Roma" finds a square in Frascati; the one we mean is in Vatican City.
  "rome/events/holy-week-easter": { search: "Piazza San Pietro, Città del Vaticano" },
  "rome/events/festa-de-noantri": { search: "San Crisogono, Trastevere, Roma" },
  // A search by name lands on a stall inside the market; this is the market itself.
  "rome/things-to-do/testaccio-market": { osm: "relation/15258037" },
  // The same place is mapped twice; either entry will do.
  "london/food/seven-dials-market": { osm: "node/438170659" },
  "london/food/the-grenadier": { osm: "node/13235500301" },
  "london/where-to-stay/the-standard-london": { osm: "node/6450459193" },
  // Mapped under a slightly different name, at the address the listing means.
  "london/where-to-stay/batty-langleys": { osm: "node/9691948117" },
  "london/food/v-and-a-cafe": { osm: "node/3761984346" },
  // Photos we looked at and left out. A listing with no photo shows a plain placeholder.
  "london/events/london-film-festival": { noPhoto: "one year's gala, with people on stage who can be recognized" },
  "london/events/notting-hill-carnival": { noPhoto: "a close portrait of one performer" },
  "london/events/pride-in-london": { noPhoto: "a crowd of people who can be recognized" },
  "london/food/noble-rot": { noPhoto: "the building is under scaffolding" },
  "london/things-to-do/hampstead-heath": { noPhoto: "a notice board, not the heath" },
};
