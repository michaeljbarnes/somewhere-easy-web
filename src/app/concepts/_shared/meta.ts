import type { ConceptId } from "./paths";

export const CONCEPTS: Record<ConceptId, { name: string; thesis: string; idea: string }> = {
  1: {
    name: "The Brief",
    thesis: "A trip is five decisions. We answer each one, you keep or change it, and the planner works from your brief.",
    idea: "Planning gets easy when there are fewer decisions.",
  },
  2: {
    name: "The Lens",
    thesis: "Say who's going once. Every page then answers for your trip, so you only read what applies to you.",
    idea: "Planning gets easy when you never repeat yourself.",
  },
  3: {
    name: "The Line",
    thesis: "A trip runs one way: book, fly, land, settle in, wander, come home. The guide is laid along that line.",
    idea: "Planning gets easy when you can see what comes next.",
  },
};

const ROME = "/guides/europe/italy/rome";

/** The screens the brief asked for, in the order a traveler meets them. */
export function screens(n: ConceptId): { label: string; href: string }[] {
  const p = (path: string) => `/concepts/${n}${path}`;
  return [
    { label: "Home", href: p("") },
    { label: "Italy hub", href: p("/guides/europe/italy") },
    { label: "Rome overview", href: p(ROME) },
    { label: "When to go", href: p(`${ROME}/when-to-go`) },
    { label: "Things to do", href: p(`${ROME}/things-to-do`) },
    { label: "Where to stay", href: p(`${ROME}/where-to-stay`) },
    { label: "Costs", href: p(`${ROME}/costs`) },
    { label: "Rome vs London", href: p("/compare/rome-vs-london") },
    // In The Lens the planner is a panel over the guide, so its links open the guide with the panel up.
    { label: "Planner chat", href: n === 2 ? p(`${ROME}?chat=open`) : p("/chat/rome") },
    { label: "Sign-up gate", href: n === 2 ? p(`${ROME}?chat=open&gate=1`) : p("/chat/rome?gate=1") },
    { label: "Sign up", href: p("/signup") },
  ];
}
