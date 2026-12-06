// The areas a city's listings are filed under. The guide's own neighborhoods
// (the Stay page) keep their names exactly; the others fill in the rest of
// the city. Outlines are in ./rome.ts and ./london.ts.

export interface AreaSeed {
  slug: string;
  name: string;
  /** What it takes in, in words. */
  covers: string;
  /** Other names the guide's Place records use for it. */
  aka?: string[];
}

export const AREAS: Record<string, AreaSeed[]> = {
  rome: [
    { slug: "centro-storico", name: "Centro Storico", covers: "Pantheon, Piazza Navona, Campo de' Fiori, Trevi and the Jewish Ghetto" },
    { slug: "spanish-steps", name: "Spanish Steps and Via Veneto", covers: "Piazza di Spagna, Piazza del Popolo, the Tridente and Barberini" },
    { slug: "monti", name: "Monti", covers: "Monti's lanes, plus the Colosseum, the Forum, the Palatine and the Capitoline Hill" },
    { slug: "trastevere", name: "Trastevere", covers: "Trastevere and the Janiculum Hill" },
    { slug: "vatican", name: "Vatican", covers: "St. Peter's, the Vatican Museums and the Borgo" },
    { slug: "prati", name: "Prati", covers: "Prati and Castel Sant'Angelo" },
    { slug: "testaccio", name: "Testaccio", covers: "Testaccio, Piramide and Ostiense" },
    { slug: "aventine", name: "Aventine", covers: "The Aventine Hill, the Circus Maximus and the Baths of Caracalla" },
    { slug: "termini-esquilino", name: "Termini and Esquilino", covers: "Termini station, Santa Maria Maggiore, Piazza Vittorio and San Lorenzo" },
    { slug: "san-giovanni", name: "Celio and San Giovanni", covers: "The Celian Hill, San Clemente and St. John Lateran" },
    { slug: "villa-borghese", name: "Villa Borghese", covers: "The park, Flaminio and Parioli", aka: ["Villa Borghese"] },
    { slug: "appia-antica", name: "Appia Antica", covers: "The Appian Way and the catacombs", aka: ["Appia Antica"] },
    { slug: "further-out", name: "Further out", covers: "EUR, Ostia Antica, Tivoli and the rest" },
  ],
  london: [
    { slug: "covent-garden-west-end", name: "Covent Garden and the West End", covers: "Covent Garden, Soho, Chinatown, Leicester Square and Trafalgar Square", aka: ["West End", "Trafalgar Square"] },
    { slug: "westminster", name: "Westminster", covers: "Westminster, St James's, Whitehall and Victoria" },
    { slug: "mayfair-marylebone", name: "Mayfair and Marylebone", covers: "Mayfair, Marylebone and Fitzrovia" },
    { slug: "bloomsbury", name: "Bloomsbury", covers: "Bloomsbury and Holborn" },
    { slug: "kings-cross-camden", name: "King's Cross and Camden", covers: "King's Cross, Camden, Regent's Park and Islington", aka: ["Camden"] },
    { slug: "the-city", name: "The City and Tower", covers: "St Paul's, Bank, Clerkenwell and Tower Hill", aka: ["Tower Hill"] },
    { slug: "shoreditch", name: "Shoreditch", covers: "Shoreditch, Spitalfields, Hoxton and Brick Lane" },
    { slug: "south-bank", name: "South Bank", covers: "South Bank, Bankside, Borough and London Bridge", aka: ["Southwark"] },
    { slug: "south-kensington", name: "South Kensington", covers: "The museums, Knightsbridge and the south side of Hyde Park" },
    { slug: "chelsea", name: "Chelsea and Belgravia", covers: "Chelsea, Belgravia and Sloane Square" },
    { slug: "notting-hill", name: "Notting Hill and Kensington", covers: "Notting Hill, Portobello Road, Kensington and Holland Park" },
    { slug: "greenwich", name: "Greenwich", covers: "Greenwich and its park" },
    { slug: "further-out", name: "Further out", covers: "Kew, Hampstead, Richmond, Wimbledon, Hampton Court and the rest" },
  ],
};

/** The area slug for a name used in the guide's Place records or neighborhoods. */
export function areaSlug(city: string, name: string): string | undefined {
  const list = AREAS[city] ?? [];
  return list.find((a) => a.name === name || a.slug === name || a.aka?.includes(name))?.slug;
}
