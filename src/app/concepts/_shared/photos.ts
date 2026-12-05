// Photographs used by the design directions. Every one is freely licensed and
// credited: most come from Wikimedia Commons (CC0, CC BY or CC BY-SA), a few
// from Unsplash. They are loaded from the source's own image server, so nothing
// is copied into the repo. Alt text and captions are ours and say only what the
// picture shows. Before launch, replace these with licensed or commissioned
// photography; the credits page lists every file.

export interface Photo {
  key: string;
  src: "commons" | "unsplash";
  /** Path on the source's image server. */
  path: string;
  w: number;
  h: number;
  alt: string;
  caption: string;
  by: string;
  license: string;
  /** The photo's own page, where the full license terms are. */
  href: string;
}

export const PHOTOS = {
  "rome": { key: "rome", src: "commons", path: "2/26/Domes_over_the_rooftops_of_Rome_at_sunset.jpg", w: 8256, h: 5504, alt: "Church domes rising over terracotta rooftops in Rome under a warm sunset sky.", caption: "Domes over the rooftops of Rome at sunset", by: "Wilfredo Rodríguez", license: "CC0", href: "https://commons.wikimedia.org/wiki/File:Domes_over_the_rooftops_of_Rome_at_sunset.jpg" },
  "rome-night": { key: "rome-night", src: "commons", path: "3/36/Saint_Peter%27s_Basilica%2C_Sant%27Angelo_bridge%2C_by_night%2C_Rome%2C_Italy.jpg", w: 4592, h: 3056, alt: "The dome of St. Peter's and a floodlit bridge reflected in the Tiber at night.", caption: "St. Peter's and the Tiber after dark", by: "Jebulon", license: "CC0", href: "https://commons.wikimedia.org/wiki/File:Saint_Peter%27s_Basilica,_Sant%27Angelo_bridge,_by_night,_Rome,_Italy.jpg" },
  "rome-rooftops": { key: "rome-rooftops", src: "commons", path: "b/b8/Rooftops_of_Rome_with_three_church_domes_from_the_Capitoline_Hill.jpg", w: 8256, h: 5504, alt: "Tiled rooftops and three church domes in Rome, seen from the Capitoline Hill.", caption: "Three domes from the Capitoline Hill", by: "Wilfredo Rodríguez", license: "CC0", href: "https://commons.wikimedia.org/wiki/File:Rooftops_of_Rome_with_three_church_domes_from_the_Capitoline_Hill.jpg" },
  "rome-pincio": { key: "rome-pincio", src: "commons", path: "3/3f/Rome_Pincio_Terrace_%2852594247196%29.jpg", w: 4512, h: 2538, alt: "People gathered along the Pincio terrace at dusk, with the dome of St. Peter's on the skyline.", caption: "The Pincio terrace at dusk", by: "Jorge Franganillo", license: "CC BY 2.0", href: "https://commons.wikimedia.org/wiki/File:Rome_Pincio_Terrace_(52594247196).jpg" },
  "colosseum": { key: "colosseum", src: "commons", path: "a/a1/Colosseum_of_Rome_and_Roman_forum.jpg", w: 7316, h: 4330, alt: "The Colosseum seen across the ruins and cypress trees of the Roman Forum.", caption: "The Colosseum from the Roman Forum", by: "Wilfredo Rodríguez", license: "CC0", href: "https://commons.wikimedia.org/wiki/File:Colosseum_of_Rome_and_Roman_forum.jpg" },
  "colosseum-dusk": { key: "colosseum-dusk", src: "commons", path: "c/c7/Rom_%28IT%29%2C_Kolosseum_--_2024_--_0610.jpg", w: 5327, h: 3551, alt: "The Colosseum lit from within at blue hour, the square around it almost empty.", caption: "The Colosseum at blue hour", by: "Anil Öztas", license: "CC BY 4.0", href: "https://commons.wikimedia.org/wiki/File:Rom_(IT),_Kolosseum_--_2024_--_0610.jpg" },
  "forum": { key: "forum", src: "commons", path: "f/fe/Foro_Romano_visto_dal_Vittoriano_Roma.jpg", w: 11183, h: 6152, alt: "Columns and ruins of the Roman Forum seen from above, with pines and domes beyond.", caption: "The Roman Forum from the Vittoriano", by: "Wolfgang Moroder", license: "CC BY-SA 3.0", href: "https://commons.wikimedia.org/wiki/File:Foro_Romano_visto_dal_Vittoriano_Roma.jpg" },
  "pantheon": { key: "pantheon", src: "commons", path: "4/4c/Pantheon_%28Rome%29%2C_Dome_interior.jpg", w: 5698, h: 4875, alt: "Looking straight up at the coffered dome of the Pantheon and its open oculus.", caption: "The dome and oculus of the Pantheon", by: "Wilfredo Rodríguez", license: "CC0", href: "https://commons.wikimedia.org/wiki/File:Pantheon_(Rome),_Dome_interior.jpg" },
  "trevi": { key: "trevi", src: "commons", path: "6/66/Fontaine_Trevi_-_Rome.jpg", w: 11184, h: 6790, alt: "The sculpted facade of the Trevi Fountain above pale turquoise water.", caption: "The Trevi Fountain", by: "Wilfredo Rodríguez", license: "CC0", href: "https://commons.wikimedia.org/wiki/File:Fontaine_Trevi_-_Rome.jpg" },
  "st-peters-square": { key: "st-peters-square", src: "commons", path: "d/d6/St_Peter%27s_Square%2C_Vatican_City_-_April_2007.jpg", w: 4200, h: 2359, alt: "St. Peter's Square and its curved colonnades seen from the basilica dome, with Rome stretching beyond.", caption: "St. Peter's Square from the dome", by: "Diliff", license: "CC BY-SA 3.0", href: "https://commons.wikimedia.org/wiki/File:St_Peter%27s_Square,_Vatican_City_-_April_2007.jpg" },
  "st-peters": { key: "st-peters", src: "commons", path: "f/f5/Basilica_di_San_Pietro_in_Vaticano_September_2015-1a.jpg", w: 13066, h: 6823, alt: "The facade and dome of St. Peter's Basilica under a clear sky.", caption: "St. Peter's Basilica", by: "Alvesgaspar", license: "CC BY-SA 4.0", href: "https://commons.wikimedia.org/wiki/File:Basilica_di_San_Pietro_in_Vaticano_September_2015-1a.jpg" },
  "vatican-stairs": { key: "vatican-stairs", src: "commons", path: "5/5b/Vatican_Museums_Spiral_Staircase_2012.jpg", w: 4336, h: 2756, alt: "The double spiral staircase of the Vatican Museums seen from above.", caption: "The spiral staircase at the Vatican Museums", by: "Colin", license: "CC BY-SA 3.0", href: "https://commons.wikimedia.org/wiki/File:Vatican_Museums_Spiral_Staircase_2012.jpg" },
  "borghese": { key: "borghese", src: "commons", path: "5/5d/Galleria_borghese_facade.jpg", w: 4378, h: 2574, alt: "The pale facade of the Borghese Gallery at the end of a gravel path.", caption: "The Borghese Gallery", by: "Alessio Damato", license: "CC BY-SA 3.0", href: "https://commons.wikimedia.org/wiki/File:Galleria_borghese_facade.jpg" },
  "navona": { key: "navona", src: "commons", path: "6/65/PiazzaNavona1.jpg", w: 6016, h: 4016, alt: "Piazza Navona with its fountain, obelisk and the church of Sant'Agnese.", caption: "Piazza Navona", by: "Meshari Alawfi", license: "CC BY 4.0", href: "https://commons.wikimedia.org/wiki/File:PiazzaNavona1.jpg" },
  "navona-night": { key: "navona-night", src: "commons", path: "7/7d/Piazza_navona_rome.JPG", w: 4288, h: 2848, alt: "Piazza Navona at night, its fountain and facades lit gold.", caption: "Piazza Navona after dark", by: "Hanc1", license: "CC BY-SA 3.0", href: "https://commons.wikimedia.org/wiki/File:Piazza_navona_rome.JPG" },
  "trastevere": { key: "trastevere", src: "commons", path: "a/a2/Piazza_di_Santa_Maria_in_Trastevere_2_%2815172097993%29.jpg", w: 4000, h: 3000, alt: "The fountain and ochre buildings of Piazza di Santa Maria in Trastevere.", caption: "Piazza di Santa Maria in Trastevere", by: "daryl_mitchell", license: "CC BY-SA 2.0", href: "https://commons.wikimedia.org/wiki/File:Piazza_di_Santa_Maria_in_Trastevere_2_(15172097993).jpg" },
  "trastevere-lane": { key: "trastevere-lane", src: "commons", path: "3/3f/Via_de_la_Scala%2C_Trastevere%2C_Roma%2C_Italia%2C_2022-09-16%2C_DD_17.jpg", w: 4923, h: 7385, alt: "A narrow cobbled lane in Trastevere between tall ochre buildings.", caption: "Via della Scala, Trastevere", by: "Diego Delso", license: "CC BY-SA 4.0", href: "https://commons.wikimedia.org/wiki/File:Via_de_la_Scala,_Trastevere,_Roma,_Italia,_2022-09-16,_DD_17.jpg" },
  "trastevere-vicolo": { key: "trastevere-vicolo", src: "commons", path: "d/d2/Vicolo_del_Cedro%2C_Trastevere%2C_Rome%2C_Lazio%2C_Italy_-_panoramio_%281%29.jpg", w: 2835, h: 1890, alt: "A quiet Trastevere side street with pink and ochre houses and climbing plants.", caption: "Vicolo del Cedro, Trastevere", by: "trolvag", license: "CC BY-SA 3.0", href: "https://commons.wikimedia.org/wiki/File:Vicolo_del_Cedro,_Trastevere,_Rome,_Lazio,_Italy_-_panoramio_(1).jpg" },
  "monti": { key: "monti", src: "commons", path: "b/b0/P_za_Madonna_dei_Monti%2C_via_dei_serpenti_e_via_Baccina_P1080717.JPG", w: 4608, h: 3456, alt: "The small piazza and church of Madonna dei Monti at a street corner in Monti.", caption: "Piazza della Madonna dei Monti", by: "Lalupa", license: "CC BY-SA 4.0", href: "https://commons.wikimedia.org/wiki/File:P_za_Madonna_dei_Monti,_via_dei_serpenti_e_via_Baccina_P1080717.JPG" },
  "castel-santangelo": { key: "castel-santangelo", src: "commons", path: "4/4d/Castel_Sant%27Angelo_at_dusk%2C_Rome%2C_Italy.jpg", w: 4371, h: 2898, alt: "Castel Sant'Angelo and its bridge glowing at dusk above the Tiber.", caption: "Castel Sant'Angelo at dusk", by: "Jebulon", license: "CC0", href: "https://commons.wikimedia.org/wiki/File:Castel_Sant%27Angelo_at_dusk,_Rome,_Italy.jpg" },
  "tiber": { key: "tiber", src: "commons", path: "c/c0/Castillo_y_puente_Sant%27Angelo%2C_Roma%2C_Italia%2C_2022-09-16%2C_DD_11.jpg", w: 8390, h: 5593, alt: "Castel Sant'Angelo and the Ponte Sant'Angelo over the Tiber on a bright day.", caption: "The Tiber at Ponte Sant'Angelo", by: "Diego Delso", license: "CC BY-SA 4.0", href: "https://commons.wikimedia.org/wiki/File:Castillo_y_puente_Sant%27Angelo,_Roma,_Italia,_2022-09-16,_DD_11.jpg" },
  "appia": { key: "appia", src: "commons", path: "c/cd/Appian_Way.jpg", w: 6016, h: 4000, alt: "An ancient stone road running between umbrella pines on the Appian Way.", caption: "The Appian Way", by: "Livioandronico2013", license: "CC BY-SA 4.0", href: "https://commons.wikimedia.org/wiki/File:Appian_Way.jpg" },
  "campo": { key: "campo", src: "commons", path: "3/37/Campo_dei_Fiori.jpg", w: 3587, h: 2513, alt: "Market stalls under white umbrellas filling Campo de' Fiori.", caption: "The market at Campo de' Fiori", by: "Myrabella", license: "CC BY-SA 3.0", href: "https://commons.wikimedia.org/wiki/File:Campo_dei_Fiori.jpg" },
  "villa-borghese": { key: "villa-borghese", src: "commons", path: "e/e7/Laghetto_and_Tempio_di_Esculapio_in_Villa_Borghese_02.jpg", w: 5346, h: 3611, alt: "A small temple on an island in the lake at Villa Borghese, ringed by trees.", caption: "The lake at Villa Borghese", by: "Krzysztof Golik", license: "CC BY-SA 4.0", href: "https://commons.wikimedia.org/wiki/File:Laghetto_and_Tempio_di_Esculapio_in_Villa_Borghese_02.jpg" },
  "wisteria": { key: "wisteria", src: "commons", path: "d/d8/RM_Acattolico%2C_il_glicine_LU00901.jpg", w: 2048, h: 1536, alt: "Wisteria in bloom over a garden path in Rome.", caption: "Wisteria at the Non-Catholic Cemetery", by: "Lalupa", license: "CC BY-SA 4.0", href: "https://commons.wikimedia.org/wiki/File:RM_Acattolico,_il_glicine_LU00901.jpg" },
  "tram": { key: "tram", src: "commons", path: "a/a0/Rome_ATAC_Tram_9222_2020_P02_Piazza_Venezia.jpg", w: 5184, h: 3456, alt: "A green tram passing umbrella pines near Piazza Venezia.", caption: "A tram at Piazza Venezia", by: "Fallaner", license: "CC BY-SA 4.0", href: "https://commons.wikimedia.org/wiki/File:Rome_ATAC_Tram_9222_2020_P02_Piazza_Venezia.jpg" },
  "leonardo": { key: "leonardo", src: "commons", path: "a/a9/Leonardo_express_train_at_Roma_Termini.jpg", w: 4032, h: 3024, alt: "A Leonardo Express train waiting at a platform at Roma Termini.", caption: "The Leonardo Express at Termini", by: "Cyril Yoshi", license: "CC BY-SA 4.0", href: "https://commons.wikimedia.org/wiki/File:Leonardo_express_train_at_Roma_Termini.jpg" },
  "carbonara": { key: "carbonara", src: "commons", path: "3/33/Espaguetis_carbonara.jpg", w: 2048, h: 1365, alt: "Spaghetti carbonara on a dark plate.", caption: "Carbonara", by: "Javier Somoza", license: "CC BY-SA 4.0", href: "https://commons.wikimedia.org/wiki/File:Espaguetis_carbonara.jpg" },
  "cacio": { key: "cacio", src: "commons", path: "9/99/Cacio_e_pepe.jpg", w: 3794, h: 2136, alt: "A bowl of cacio e pepe beside a wedge of pecorino.", caption: "Cacio e pepe", by: "Popo le Chien", license: "CC BY-SA 3.0", href: "https://commons.wikimedia.org/wiki/File:Cacio_e_pepe.jpg" },
  "suppli": { key: "suppli", src: "commons", path: "5/5a/Italian_Suppl%C3%AC.jpg", w: 1944, h: 2592, alt: "Fried supplì and croquettes on a metal tray.", caption: "Supplì", by: "Nicholas Gemini", license: "CC BY-SA 4.0", href: "https://commons.wikimedia.org/wiki/File:Italian_Suppl%C3%AC.jpg" },
  "pizza-taglio": { key: "pizza-taglio", src: "commons", path: "6/6e/Alice_Pizza_Piola_3.jpg", w: 3648, h: 2736, alt: "Trays of pizza al taglio behind a glass counter.", caption: "Pizza al taglio at the counter", by: "Saggittarius A", license: "CC BY 4.0", href: "https://commons.wikimedia.org/wiki/File:Alice_Pizza_Piola_3.jpg" },
  "carciofi": { key: "carciofi", src: "commons", path: "6/6f/Carciofi_alla_Romana.jpg", w: 4741, h: 2931, alt: "Three braised Roman-style artichokes on a white plate.", caption: "Carciofi alla romana", by: "C. Shen", license: "CC BY-SA 3.0", href: "https://commons.wikimedia.org/wiki/File:Carciofi_alla_Romana.jpg" },
  "espresso": { key: "espresso", src: "commons", path: "2/28/Espresso_machine_and_counter_of_a_coffee_bar_in_Rome.jpg", w: 8256, h: 5504, alt: "An espresso machine and counter in a coffee bar in Rome.", caption: "A coffee bar counter in Rome", by: "Wilfredo Rodríguez", license: "CC0", href: "https://commons.wikimedia.org/wiki/File:Espresso_machine_and_counter_of_a_coffee_bar_in_Rome.jpg" },
  "london": { key: "london", src: "commons", path: "6/67/London_Skyline_%28125508655%29.jpeg", w: 2048, h: 1152, alt: "London at dusk from above, with the Thames, Tower Bridge and the Shard lit up.", caption: "The Thames and Tower Bridge at dusk", by: "Ilya Grigorik", license: "CC BY-SA 3.0", href: "https://commons.wikimedia.org/wiki/File:London_Skyline_(125508655).jpeg" },
  "london-city": { key: "london-city", src: "commons", path: "d/df/London_MMB_%C2%BB053_River_Thames_and_the_City.jpg", w: 4095, h: 2367, alt: "The towers of the City of London across the Thames at twilight.", caption: "The City from the river", by: "mattbuck", license: "CC BY-SA 4.0", href: "https://commons.wikimedia.org/wiki/File:London_MMB_%C2%BB053_River_Thames_and_the_City.jpg" },
  "tower-bridge": { key: "tower-bridge", src: "commons", path: "4/44/Tower_Bridge_London_Feb_2006.jpg", w: 9462, h: 4734, alt: "Tower Bridge lit against a deep blue evening sky.", caption: "Tower Bridge", by: "Diliff", license: "CC BY-SA 3.0", href: "https://commons.wikimedia.org/wiki/File:Tower_Bridge_London_Feb_2006.jpg" },
  "westminster": { key: "westminster", src: "commons", path: "3/3f/Palace_of_Westminster_seen_from_the_north_bank_of_the_Thames%2C_London.jpg", w: 12233, h: 6881, alt: "The Palace of Westminster and the Elizabeth Tower across the Thames.", caption: "The Palace of Westminster", by: "Christian David", license: "CC BY-SA 4.0", href: "https://commons.wikimedia.org/wiki/File:Palace_of_Westminster_seen_from_the_north_bank_of_the_Thames,_London.jpg" },
  "british-museum": { key: "british-museum", src: "commons", path: "2/2e/British_Museum_Dome.jpg", w: 1972, h: 1311, alt: "The glass-roofed Great Court of the British Museum with visitors below.", caption: "The Great Court at the British Museum", by: "Eric Pouhier", license: "CC BY-SA 3.0", href: "https://commons.wikimedia.org/wiki/File:British_Museum_Dome.jpg" },
  "national-gallery": { key: "national-gallery", src: "commons", path: "a/a6/Trafalgar_Square%2C_London_2_-_Jun_2009.jpg", w: 4161, h: 2754, alt: "A fountain in Trafalgar Square with the National Gallery behind.", caption: "The National Gallery from Trafalgar Square", by: "Diliff", license: "CC BY-SA 3.0", href: "https://commons.wikimedia.org/wiki/File:Trafalgar_Square,_London_2_-_Jun_2009.jpg" },
  "tower-of-london": { key: "tower-of-london", src: "commons", path: "2/2c/Tower_of_London_viewed_from_the_River_Thames.jpg", w: 3948, h: 2479, alt: "The White Tower and outer walls of the Tower of London seen from the river.", caption: "The Tower of London", by: "Bob Collowan", license: "CC BY-SA 3.0", href: "https://commons.wikimedia.org/wiki/File:Tower_of_London_viewed_from_the_River_Thames.jpg" },
  "westminster-abbey": { key: "westminster-abbey", src: "commons", path: "c/c5/London_Westminster_Abbey_P1130951.jpg", w: 4608, h: 3456, alt: "The twin west towers of Westminster Abbey seen from below.", caption: "Westminster Abbey", by: "Ermell", license: "CC BY-SA 4.0", href: "https://commons.wikimedia.org/wiki/File:London_Westminster_Abbey_P1130951.jpg" },
  "tate-modern": { key: "tate-modern", src: "commons", path: "8/87/Tate_Modern%2C_Londres%2C_Inglaterra%2C_2014-08-11%2C_DD_124.JPG", w: 3378, h: 4973, alt: "The brick chimney of Tate Modern against a blue sky.", caption: "Tate Modern", by: "Diego Delso", license: "CC BY-SA 4.0", href: "https://commons.wikimedia.org/wiki/File:Tate_Modern,_Londres,_Inglaterra,_2014-08-11,_DD_124.JPG" },
  "borough-market": { key: "borough-market", src: "commons", path: "b/bf/Borough_Market_%284701274756%29.jpg", w: 2272, h: 1704, alt: "Crowds under the green ironwork and sign of Borough Market.", caption: "Borough Market", by: "Jeremy Keith", license: "CC BY 2.0", href: "https://commons.wikimedia.org/wiki/File:Borough_Market_(4701274756).jpg" },
  "natural-history": { key: "natural-history", src: "commons", path: "a/a0/Museo_de_Historia_Natural%2C_Londres%2C_Inglaterra%2C_2022-11-25%2C_DD_50-52_HDR.jpg", w: 7450, h: 4489, alt: "The vaulted Hintze Hall of the Natural History Museum with a whale skeleton hanging overhead.", caption: "Hintze Hall at the Natural History Museum", by: "Diego Delso", license: "CC BY-SA 4.0", href: "https://commons.wikimedia.org/wiki/File:Museo_de_Historia_Natural,_Londres,_Inglaterra,_2022-11-25,_DD_50-52_HDR.jpg" },
  "west-end": { key: "west-end", src: "commons", path: "f/fd/Lyric_Theatre%2C_Shaftesbury_Avenue_-_geograph.org.uk_-_7746457.jpg", w: 4032, h: 2268, alt: "Shaftesbury Avenue at night with theatre lights and a red double-decker bus.", caption: "Shaftesbury Avenue in the West End", by: "Bryn Holmes", license: "CC BY-SA 2.0", href: "https://commons.wikimedia.org/wiki/File:Lyric_Theatre,_Shaftesbury_Avenue_-_geograph.org.uk_-_7746457.jpg" },
  "south-bank": { key: "south-bank", src: "commons", path: "c/c9/London_Eye_at_Night_%28long_exposure%29.JPG", w: 3437, h: 3437, alt: "The London Eye glowing red over the Thames at night.", caption: "The London Eye from the river", by: "Martin Falbisoner", license: "CC BY-SA 3.0", href: "https://commons.wikimedia.org/wiki/File:London_Eye_at_Night_(long_exposure).JPG" },
  "st-pauls": { key: "st-pauls", src: "commons", path: "0/00/St_Paul_Cathedral_-_Thames_Night_Long_Exposure_02.jpg", w: 5184, h: 2916, alt: "St Paul's Cathedral and the Millennium Bridge reflected in the Thames at night.", caption: "St Paul's and the Millennium Bridge", by: "Rafa Esteve", license: "CC BY-SA 4.0", href: "https://commons.wikimedia.org/wiki/File:St_Paul_Cathedral_-_Thames_Night_Long_Exposure_02.jpg" },
  "camden": { key: "camden", src: "commons", path: "e/e4/Camden_Lock_Market_-_geograph.org.uk_-_8002346.jpg", w: 4032, h: 3024, alt: "Camden Lock Market crowded with visitors on a bright day.", caption: "Camden Lock Market", by: "Mr Ignavy", license: "CC BY-SA 2.0", href: "https://commons.wikimedia.org/wiki/File:Camden_Lock_Market_-_geograph.org.uk_-_8002346.jpg" },
  "covent-garden": { key: "covent-garden", src: "commons", path: "7/77/London%2C_Covent_Garden_--_2016_--_4878.jpg", w: 4522, h: 3392, alt: "The glass-roofed market hall at Covent Garden.", caption: "Covent Garden market", by: "Dietmar Rabich", license: "CC BY-SA 4.0", href: "https://commons.wikimedia.org/wiki/File:London,_Covent_Garden_--_2016_--_4878.jpg" },
  "bloomsbury": { key: "bloomsbury", src: "commons", path: "2/2c/Bloomsbury_%2C_Bedford_Square_-_geograph.org.uk_-_5882544.jpg", w: 1600, h: 1437, alt: "Georgian terraced houses on Bedford Square in Bloomsbury.", caption: "Bedford Square, Bloomsbury", by: "Jim Osley", license: "CC BY-SA 2.0", href: "https://commons.wikimedia.org/wiki/File:Bloomsbury_,_Bedford_Square_-_geograph.org.uk_-_5882544.jpg" },
  "south-kensington": { key: "south-kensington", src: "commons", path: "f/f0/London_Queen%27s_Gate_-20130715-RM-144920.jpg", w: 4090, h: 2791, alt: "A long row of white stucco townhouses on Queen's Gate.", caption: "Queen's Gate, South Kensington", by: "Ermell", license: "CC BY-SA 4.0", href: "https://commons.wikimedia.org/wiki/File:London_Queen%27s_Gate_-20130715-RM-144920.jpg" },
  "shoreditch": { key: "shoreditch", src: "commons", path: "5/50/Street_art_in_Chance_Street%2C_Shoreditch_-_geograph.org.uk_-_3810149.jpg", w: 4000, h: 3000, alt: "A large hedgehog mural on a brick wall in Shoreditch.", caption: "Street art on Chance Street, Shoreditch", by: "Marathon", license: "CC BY-SA 2.0", href: "https://commons.wikimedia.org/wiki/File:Street_art_in_Chance_Street,_Shoreditch_-_geograph.org.uk_-_3810149.jpg" },
  "tube": { key: "tube", src: "commons", path: "d/d3/Willesden_Junction_station_MMB_02_1972_stock.jpg", w: 2225, h: 1456, alt: "A red, white and blue Underground train at an open-air platform.", caption: "An Underground train at Willesden Junction", by: "mattbuck", license: "CC BY-SA 3.0", href: "https://commons.wikimedia.org/wiki/File:Willesden_Junction_station_MMB_02_1972_stock.jpg" },
  "pub": { key: "pub", src: "commons", path: "7/7c/London_Market_Porter%2C_Borough%2C_SE1-20130714-RM-201327.jpg", w: 3456, h: 4608, alt: "The Market Porter pub on a street corner in Borough, with drinkers outside.", caption: "The Market Porter, Borough", by: "Ermell", license: "CC BY-SA 4.0", href: "https://commons.wikimedia.org/wiki/File:London_Market_Porter,_Borough,_SE1-20130714-RM-201327.jpg" },
  "roast": { key: "roast", src: "commons", path: "6/63/A_roast_lamb_dinner_at_Black_Horse_Inn%2C_Nuthurst_West_Sussex_England.jpg", w: 5059, h: 2846, alt: "A pub roast dinner with Yorkshire pudding, roast potatoes and gravy.", caption: "A roast dinner at a pub", by: "Acabashi", license: "CC BY-SA 4.0", href: "https://commons.wikimedia.org/wiki/File:A_roast_lamb_dinner_at_Black_Horse_Inn,_Nuthurst_West_Sussex_England.jpg" },
  "fish-chips": { key: "fish-chips", src: "commons", path: "b/be/Fish_and_chips_plate_with_peas.jpg", w: 4048, h: 3036, alt: "Battered fish with chips, peas and tartare sauce on a plate.", caption: "Fish and chips", by: "Grendelkhan", license: "CC BY-SA 4.0", href: "https://commons.wikimedia.org/wiki/File:Fish_and_chips_plate_with_peas.jpg" },
  "tea": { key: "tea", src: "commons", path: "0/0f/Lavender_cake%2C_High_Tea_at_the_Savoy_Hotel%2C_London.jpg", w: 3024, h: 4032, alt: "A slice of cake and a cup of tea on a white tablecloth.", caption: "Afternoon tea at the Savoy", by: "Payton Walton", license: "CC BY-SA 4.0", href: "https://commons.wikimedia.org/wiki/File:Lavender_cake,_High_Tea_at_the_Savoy_Hotel,_London.jpg" },
  "st-james-park": { key: "st-james-park", src: "commons", path: "e/e4/St_James%27s_Park_Lake_%E2%80%93_East_from_the_Blue_Bridge_-_2012-10-06.jpg", w: 12116, h: 6155, alt: "The lake at St James's Park with Whitehall rooftops and the London Eye beyond the trees.", caption: "St James's Park", by: "Colin", license: "CC BY-SA 3.0", href: "https://commons.wikimedia.org/wiki/File:St_James%27s_Park_Lake_%E2%80%93_East_from_the_Blue_Bridge_-_2012-10-06.jpg" },
  "florence": { key: "florence", src: "commons", path: "7/77/Florence_Duomo_from_Michelangelo_hill.jpg", w: 3308, h: 2399, alt: "The cathedral dome and bell tower of Florence above the rooftops at dusk.", caption: "The Duomo from Piazzale Michelangelo", by: "Petar Milošević", license: "CC BY-SA 4.0", href: "https://commons.wikimedia.org/wiki/File:Florence_Duomo_from_Michelangelo_hill.jpg" },
  "florence-arno": { key: "florence-arno", src: "commons", path: "a/a2/Ponte_Vecchio_at_sunset_from_Piazzale_Michelangelo_Florence_2023_dllu.jpg", w: 11514, h: 8567, alt: "The Arno and the Ponte Vecchio in soft evening light, seen from above.", caption: "The Ponte Vecchio at sunset", by: "Daniel Lu", license: "CC BY-SA 4.0", href: "https://commons.wikimedia.org/wiki/File:Ponte_Vecchio_at_sunset_from_Piazzale_Michelangelo_Florence_2023_dllu.jpg" },
  "venice": { key: "venice", src: "commons", path: "a/a3/Canal_Grande_Chiesa_della_Salute_e_Dogana_dal_ponte_dell_Accademia.jpg", w: 7307, h: 4912, alt: "A gondola on the Grand Canal in front of the domed church of Santa Maria della Salute.", caption: "The Grand Canal and the Salute", by: "Wolfgang Moroder", license: "CC BY-SA 3.0", href: "https://commons.wikimedia.org/wiki/File:Canal_Grande_Chiesa_della_Salute_e_Dogana_dal_ponte_dell_Accademia.jpg" },
  "venice-rialto": { key: "venice-rialto", src: "commons", path: "2/2a/Ponte_di_Rialto_Venice_1.jpg", w: 5100, h: 3385, alt: "Boats passing under the Rialto Bridge at dusk.", caption: "The Rialto Bridge", by: "kallerna", license: "CC BY-SA 4.0", href: "https://commons.wikimedia.org/wiki/File:Ponte_di_Rialto_Venice_1.jpg" },
  "amalfi-coast": { key: "amalfi-coast", src: "unsplash", path: "photo-1583844056282-baef15d37fa8", w: 6242, h: 4161, alt: "The houses of Positano stacked up the hillside above the sea at dusk.", caption: "Positano at dusk", by: "Sebastian Leonhardt", license: "Unsplash License", href: "https://unsplash.com/photos/c6K0dII6qrA" },
  "positano": { key: "positano", src: "commons", path: "0/08/Positano_%28Italy%29_04.jpg", w: 5175, h: 3432, alt: "Pastel houses climbing the cliff at Positano on a clear day.", caption: "Positano", by: "Bernard Gagnon", license: "CC BY 4.0", href: "https://commons.wikimedia.org/wiki/File:Positano_(Italy)_04.jpg" },
  "italy": { key: "italy", src: "unsplash", path: "7/tuscany.jpg", w: 2000, h: 1333, alt: "Morning sun through cypress trees over the hazy hills of the Val d'Orcia.", caption: "The Val d'Orcia, Tuscany", by: "Daniel Genser", license: "Unsplash License", href: "https://unsplash.com/photos/PzPbh-faPgU" },
  "tuscany": { key: "tuscany", src: "commons", path: "2/2f/Val_d%27orcia_-pienza.JPG", w: 2576, h: 1716, alt: "Two cypress trees on a green hillside in the Val d'Orcia.", caption: "Cypresses in the Val d'Orcia", by: "Stefanoacetelli", license: "CC BY-SA 3.0", href: "https://commons.wikimedia.org/wiki/File:Val_d%27orcia_-pienza.JPG" },
  "paris": { key: "paris", src: "commons", path: "d/de/Eiffel_Tower_and_Pont_Alexandre_III_at_night.jpg", w: 4288, h: 2748, alt: "The Seine, Pont Alexandre III and the Eiffel Tower lit up at night.", caption: "The Seine at night", by: "Getfunky Paris", license: "CC BY 2.0", href: "https://commons.wikimedia.org/wiki/File:Eiffel_Tower_and_Pont_Alexandre_III_at_night.jpg" },
  "lisbon": { key: "lisbon", src: "commons", path: "f/f6/View_from_Miradouro_de_Santa_Luzia%2C_Lisbon%2C_20250603_2016_9045.jpg", w: 4900, h: 3270, alt: "The terracotta rooftops of Alfama, with the white dome of Santa Engrácia and the Tagus beyond.", caption: "Alfama from the Miradouro de Santa Luzia", by: "Jakub Hałun", license: "CC BY 4.0", href: "https://commons.wikimedia.org/wiki/File:View_from_Miradouro_de_Santa_Luzia,_Lisbon,_20250603_2016_9045.jpg" },
  "edinburgh": { key: "edinburgh", src: "commons", path: "2/25/Edinburgh_skyline_from_Calton_Hill_-_geograph.org.uk_-_7467002.jpg", w: 1600, h: 1089, alt: "The skyline and castle of Edinburgh seen from Calton Hill.", caption: "Edinburgh from Calton Hill", by: "Jim Barton", license: "CC BY-SA 2.0", href: "https://commons.wikimedia.org/wiki/File:Edinburgh_skyline_from_Calton_Hill_-_geograph.org.uk_-_7467002.jpg" },
  "france": { key: "france", src: "commons", path: "0/0d/Mont_St_Michel_at_sunrise.jpg", w: 6000, h: 4000, alt: "Mont Saint-Michel reflected in still water at sunrise.", caption: "Mont Saint-Michel at sunrise", by: "Lynx1211", license: "CC BY-SA 4.0", href: "https://commons.wikimedia.org/wiki/File:Mont_St_Michel_at_sunrise.jpg" },
  "provence": { key: "provence", src: "commons", path: "e/e3/Lavender_in_Provence%2C_France_%2851694933161%29.jpg", w: 6240, h: 4160, alt: "Rows of lavender in bloom in Provence.", caption: "Lavender in Provence", by: "dronepicr", license: "CC BY 2.0", href: "https://commons.wikimedia.org/wiki/File:Lavender_in_Provence,_France_(51694933161).jpg" },
  "portugal": { key: "portugal", src: "commons", path: "2/21/Rabelo_boats_and_Ribeira_seen_from_Cais_de_Gaia%2C_20250605_1623_9879.jpg", w: 5920, h: 3951, alt: "Traditional rabelo boats on the Douro with the Ribeira district of Porto behind.", caption: "Porto from across the Douro", by: "Jakub Hałun", license: "CC BY 4.0", href: "https://commons.wikimedia.org/wiki/File:Rabelo_boats_and_Ribeira_seen_from_Cais_de_Gaia,_20250605_1623_9879.jpg" },
  "united-kingdom": { key: "united-kingdom", src: "commons", path: "7/7d/Bibury_2015_04.jpg", w: 5184, h: 3456, alt: "Stone cottages along a lane in Bibury in the Cotswolds.", caption: "Bibury, the Cotswolds", by: "Mike Peel", license: "CC BY-SA 4.0", href: "https://commons.wikimedia.org/wiki/File:Bibury_2015_04.jpg" },
  "highlands": { key: "highlands", src: "commons", path: "4/44/Glencoe_Lochan_reflections_3_20211022.jpg", w: 9456, h: 3817, alt: "A wooded hill reflected in a still loch at Glencoe.", caption: "Glencoe Lochan, the Highlands", by: "Daniel Kraft", license: "CC BY-SA 3.0", href: "https://commons.wikimedia.org/wiki/File:Glencoe_Lochan_reflections_3_20211022.jpg" },
  "europe": { key: "europe", src: "commons", path: "a/a2/RhB_Ge_4-4_II_614_Glacier_Express_on_Landwasser_Viaduct.jpg", w: 6307, h: 4205, alt: "A red train crossing the stone Landwasser Viaduct in the Swiss Alps.", caption: "The Landwasser Viaduct, Switzerland", by: "David Gubler", license: "CC BY-SA 4.0", href: "https://commons.wikimedia.org/wiki/File:RhB_Ge_4-4_II_614_Glacier_Express_on_Landwasser_Viaduct.jpg" },
} satisfies Record<string, Photo>;

export type PhotoKey = keyof typeof PHOTOS;

export const photo = (key: PhotoKey): Photo => PHOTOS[key];

// Wikimedia serves thumbnails at these fixed widths only.
const COMMONS_WIDTHS = [330, 500, 960, 1280, 1920];
const UNSPLASH_WIDTHS = [330, 500, 960, 1280, 1920];

function commonsUrl(p: Photo, width: number): string {
  const file = p.path.slice(p.path.lastIndexOf("/") + 1);
  return `https://upload.wikimedia.org/wikipedia/commons/thumb/${p.path}/${width}px-${file}`;
}

const unsplashUrl = (p: Photo, width: number) => `https://images.unsplash.com/${p.path}?auto=format&fit=max&w=${width}&q=70`;

/** The widths this photo can be served at, never wider than the original. */
export function widthsFor(p: Photo, max = 1920): number[] {
  const all = p.src === "commons" ? COMMONS_WIDTHS : UNSPLASH_WIDTHS;
  const ok = all.filter((w) => w < p.w && w <= max);
  return ok.length ? ok : [all[0]];
}

export const photoUrl = (p: Photo, width: number) => (p.src === "commons" ? commonsUrl(p, width) : unsplashUrl(p, width));

export const photoSrcSet = (p: Photo, max?: number) =>
  widthsFor(p, max)
    .map((w) => `${photoUrl(p, w)} ${w}w`)
    .join(", ");

const LICENSE_URLS: Record<string, string> = {
  CC0: "https://creativecommons.org/publicdomain/zero/1.0/",
  "Unsplash License": "https://unsplash.com/license",
};

export function licenseUrl(license: string): string {
  if (LICENSE_URLS[license]) return LICENSE_URLS[license];
  const m = license.match(/^CC (BY(?:-SA)?) (\d\.\d)$/);
  return m ? `https://creativecommons.org/licenses/${m[1].toLowerCase()}/${m[2]}/` : "https://commons.wikimedia.org/wiki/Commons:Licensing";
}

/** "Photo: Name, CC BY-SA 4.0" */
export const creditText = (p: Photo) => `${p.by}, ${p.license}`;

// Which photo goes with which part of a guide. A missing entry means there is
// no honest picture for it yet, and the designs leave the slot out.

const PLACE_PHOTOS: Record<string, PhotoKey> = {
  "rome-colosseum": "colosseum",
  "rome-vatican-museums": "vatican-stairs",
  "rome-st-peters": "st-peters",
  "rome-pantheon": "pantheon",
  "rome-trevi": "trevi",
  "rome-borghese": "borghese",
  "rome-piazza-navona": "navona",
  "rome-trastevere-evening": "trastevere",
  "rome-monti-walk": "monti",
  "rome-castel-santangelo": "castel-santangelo",
  "rome-appian-way": "appia",
  "rome-food-tour": "suppli",
  "london-british-museum": "british-museum",
  "london-national-gallery": "national-gallery",
  "london-tower": "tower-of-london",
  "london-westminster-abbey": "westminster-abbey",
  "london-tate-modern": "tate-modern",
  "london-borough-market": "borough-market",
  "london-natural-history": "natural-history",
  "london-west-end-show": "west-end",
  "london-south-bank-walk": "st-pauls",
  "london-camden": "camden",
};

const HOOD_PHOTOS: Record<string, PhotoKey> = {
  "Centro Storico": "navona-night",
  Monti: "monti",
  Trastevere: "trastevere-lane",
  Prati: "tiber",
  "Termini and Esquilino": "leonardo",
  "Covent Garden and the West End": "covent-garden",
  "South Bank": "south-bank",
  Bloomsbury: "bloomsbury",
  "South Kensington": "south-kensington",
  Shoreditch: "shoreditch",
};

const DISH_PHOTOS: Record<string, PhotoKey> = {
  "Cacio e pepe": "cacio",
  Carbonara: "carbonara",
  "Supplì": "suppli",
  "Pizza al taglio": "pizza-taglio",
  "Carciofi alla romana": "carciofi",
  "Sunday roast": "roast",
  "Fish and chips": "fish-chips",
  "Afternoon tea": "tea",
};

const TAB_PHOTOS: Record<string, Record<string, PhotoKey>> = {
  rome: {
    "": "rome",
    "when-to-go": "wisteria",
    "things-to-do": "forum",
    events: "st-peters-square",
    "where-to-stay": "trastevere-vicolo",
    food: "campo",
    "getting-around": "tram",
    costs: "espresso",
    safety: "trevi",
    reviews: "rome-pincio",
  },
  london: {
    "": "london",
    "when-to-go": "st-james-park",
    "things-to-do": "westminster",
    events: "west-end",
    "where-to-stay": "london-city",
    food: "pub",
    "getting-around": "tube",
    costs: "borough-market",
    safety: "tower-bridge",
    reviews: "st-james-park",
  },
};

const MORE_PHOTOS: Record<string, PhotoKey[]> = {
  europe: ["italy", "united-kingdom", "france", "portugal"],
  italy: ["tuscany", "positano", "florence-arno", "venice-rialto"],
  "united-kingdom": ["highlands", "edinburgh", "london-city"],
  france: ["provence", "paris"],
  portugal: ["lisbon"],
  rome: ["rome-night", "rome-rooftops", "colosseum-dusk", "forum", "castel-santangelo", "villa-borghese", "campo", "navona-night"],
  london: ["london-city", "tower-bridge", "westminster", "st-pauls", "st-james-park", "west-end"],
  florence: ["florence-arno"],
  venice: ["venice-rialto"],
  "amalfi-coast": ["positano"],
};

const get = (key: PhotoKey | undefined): Photo | undefined => (key ? PHOTOS[key] : undefined);

/** The opening photograph for a guide. Every guide has one. */
export const guidePhoto = (slug: string): Photo => PHOTOS[slug as PhotoKey] ?? PHOTOS.europe;
export const tabPhoto = (slug: string, tab: string): Photo => get(TAB_PHOTOS[slug]?.[tab]) ?? guidePhoto(slug);
export const placePhoto = (id: string): Photo | undefined => get(PLACE_PHOTOS[id]);
export const hoodPhoto = (name: string): Photo | undefined => get(HOOD_PHOTOS[name]);
export const dishPhoto = (name: string): Photo | undefined => get(DISH_PHOTOS[name]);
export const morePhotos = (slug: string): Photo[] => (MORE_PHOTOS[slug] ?? []).map((k) => PHOTOS[k]);
