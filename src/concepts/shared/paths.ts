export type ConceptId = 1 | 2 | 3;

export function conceptPaths(n: ConceptId) {
  return {
    home: `/concepts/${n}`,
    italy: `/concepts/${n}/italy`,
    place: (slug: string, tab = "") => (tab ? `/concepts/${n}/${slug}/${tab}` : `/concepts/${n}/${slug}`),
    compare: `/concepts/${n}/compare/rome-vs-london`,
    chat: (place: string, extra?: Record<string, string>) => {
      const params = new URLSearchParams({ place });
      for (const [key, value] of Object.entries(extra ?? {})) {
        if (value) params.set(key, value);
      }
      return `/concepts/${n}/chat?${params.toString()}`;
    },
    signup: (place = "rome") => `/concepts/${n}/signup?place=${place}`,
    setting: `/concepts/${n}?setting=1`,
  };
}
