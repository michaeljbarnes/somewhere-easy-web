export type Shot = { src: string; alt: string; caption: string };

function shot(id: string, alt: string, caption: string, width = 1800): Shot {
  return {
    src: `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${width}&q=80`,
    alt,
    caption,
  };
}

export const photos = {
  rome: shot("1552832230-c0197dd311b5", "The Colosseum in Rome, across a city street", "The Colosseum"),
  romeStreet: shot("1529260830199-42c24126f198", "A narrow Rome street with scooters and warm stone walls", "A street in the center"),
  pantheon: shot("1515542622106-78bda8ba0e5b", "The Pantheon portico and dome in Rome", "The Pantheon"),
  trevi: shot("1525874684015-58379d421a52", "Trevi Fountain crowded with pale stone figures", "Trevi Fountain"),
  vatican: shot("1531572753322-ad063cecc140", "St. Peter's Basilica and the square in Vatican City", "St. Peter's"),
  florence: shot("1541370976299-4d24ebbc9077", "Florence rooftops and the Duomo in late light", "Florence"),
  venice: shot("1523906834658-6e24ef2386f9", "A Venice canal with boats and pastel buildings", "Venice"),
  amalfi: shot("1534445867742-43195f401b6c", "Cliffside Amalfi Coast town above the sea", "The Amalfi Coast"),
  tuscany: shot("1467269204594-9661b134dd2b", "A hill town in the Italian countryside", "Italy, from the hills"),
  london: shot("1513635269975-59663e0ac1ad", "The Palace of Westminster and the Thames in London", "Westminster"),
  londonBridge: shot("1486299267070-83823f5448dd", "Tower Bridge over the Thames", "Tower Bridge"),
  londonStreet: shot("1520986606214-8b456906c813", "A red telephone box on a London street", "A London street"),
  pasta: shot("1551183053-bf91a1d81141", "A plate of pasta on a restaurant table", "A Roman table"),
};

const bySlug: Record<string, Shot> = {
  rome: photos.rome,
  london: photos.london,
  italy: photos.tuscany,
  florence: photos.florence,
  venice: photos.venice,
  "amalfi-coast": photos.amalfi,
};

export function photoFor(slug: string): Shot {
  return bySlug[slug] ?? photos.tuscany;
}
