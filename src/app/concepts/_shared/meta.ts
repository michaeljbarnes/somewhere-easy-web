import type { ConceptId } from "./paths";

export interface Concept {
  name: string;
  /** What makes a guide page a pleasure, in one line. */
  thesis: string;
  /** What kind of direction it is. */
  kind: string;
  /** The reference it follows most closely, and what it keeps from it. */
  primary: { name: string; url: string; keeps: string };
  /** One or two details taken from elsewhere. */
  details: { name: string; url: string; takes: string }[];
  /** How pictures are chosen and cropped. */
  artDirection: string;
}

export const CONCEPTS: Record<ConceptId, Concept> = {
  1: {
    name: "The Sunday Supplement",
    kind: "Type-led magazine",
    thesis: "A guide is a pleasure when it reads like the travel section you keep: one big photograph, numbered chapters and type worth sitting down with.",
    primary: {
      name: "Condé Nast Traveler, Rome guide",
      url: "https://www.cntraveler.com/destinations/rome",
      keeps: "Small-caps breadcrumb, one full-width opening photograph with its credit, a display serif over a text serif, and the same section order on every guide.",
    },
    details: [
      { name: "AFAR, Rome guide", url: "https://www.afar.com/travel-guides/italy/rome/guide", takes: "Chapters asked as plain questions, with the answer first." },
      { name: "21st.dev, Article With Author Sidebar", url: "https://21st.dev", takes: "A long read beside a narrow column that holds the contents and the facts at a glance." },
    ],
    artDirection:
      "One opening photograph per page, wide (3:2 on phones, 21:9 on desktop), in warm natural light with the subject off-center. Smaller pictures sit in the text column at 3:2 or 4:5 with a caption and credit underneath, like a magazine. No text over pictures.",
  },
  2: {
    name: "The Field Guide",
    kind: "Illustration-led notebook",
    thesis: "A guide is a pleasure when it feels like a friend's notebook: a map you can read at a glance, notes in the margin and the good stuff marked.",
    primary: {
      name: "Wildsam field guides",
      url: "https://www.wildsam.com",
      keeps: "The guide as an object you'd keep: a big condensed title, a cover for each place, drawn maps and a storyteller's headings.",
    },
    details: [
      { name: "Rick Steves, Rome", url: "https://www.ricksteves.com/europe/italy/rome", takes: "The plain \"At a glance\" list that opens the guide." },
      { name: "Hipcamp and Headspace", url: "https://www.hipcamp.com", takes: "Friendly flat color and simple line drawings instead of stock icons." },
    ],
    artDirection:
      "Drawings lead: sketch maps drawn to scale from open map data, with numbered pins that match the lists. Photographs are small prints taped to the page (4:3 or 3:4), one subject each, straight-on, with a typewritten caption and credit. No full-width photography.",
  },
  3: {
    name: "The Postcard",
    kind: "Photo-led",
    thesis: "A guide is a pleasure when it shows you the place first: big photographs, short captions and words only where you need them.",
    primary: {
      name: "Indagare destination pages",
      url: "https://www.indagare.com/destinations",
      keeps: "Edge-to-edge photography with almost nothing on top of it, quiet dark surroundings and widely spaced capitals.",
    },
    details: [
      { name: "Lonely Planet, Rome", url: "https://www.lonelyplanet.com/destinations/italy/rome", takes: "A row of pictures you can swipe, and a plain travel-information block for the facts." },
      { name: "Kinfolk", url: "https://www.kinfolk.com", takes: "Small, calm captions that say what you're looking at." },
    ],
    artDirection:
      "Photographs carry the page. Each guide opens on one edge-to-edge picture at a fixed shape (4:5 on phones, 16:9 on tablets, 21:9 on laptops, 3:1 on wide screens; chapter pages open shorter, at 3:2, 21:9 and 3:1): blue hour, dusk or early light, a clear horizon, no faces to camera. Tiles are 4:5, 1:1 and 3:2 in a fixed mosaic, and food is shot close and plain. Nothing is ever printed on a photograph: the caption and credit sit underneath, on the dark page.",
  },
};

const ROME = "/guides/europe/italy/rome";

/** The screens the brief asks for, in the order a reader meets them. */
export function screens(n: ConceptId): { label: string; href: string }[] {
  const p = (path: string) => `/concepts/${n}${path}`;
  return [
    { label: "Home", href: p("") },
    { label: "Italy", href: p("/guides/europe/italy") },
    { label: "Rome guide", href: p(ROME) },
    { label: "When to go", href: p(`${ROME}/when-to-go`) },
    { label: "What to see", href: p(`${ROME}/things-to-do`) },
    { label: "Where to stay", href: p(`${ROME}/where-to-stay`) },
    { label: "What to eat", href: p(`${ROME}/food`) },
    { label: "Rome or London", href: p("/compare/rome-vs-london") },
    { label: "Chat invitation", href: p(`${ROME}#ask`) },
    { label: "Chat", href: p("/chat/rome") },
    { label: "Sign-up gate", href: p("/chat/rome?gate=1") },
    { label: "Sign up", href: p("/signup") },
  ];
}
