# AGENTS.md

Rules for every AI coding agent working in this repo (Claude, Grok, Cursor, others).
Full context, history and backlog: [`docs/HANDOFF.md`](docs/HANDOFF.md). Read it before your first task.

## The project

Somewhere Easy guide website: destination guides (SEO + structured data for the Somewhere Easy app and
Riva travel agency), rankings, reviews, comparisons and a planner chat. Next.js 15 App Router, React 19,
TypeScript, Tailwind 4, Vercel AI SDK v5, all models via Vercel AI Gateway. Deployed on Vercel; merging
to `main` deploys production. The mobile app is a separate repo.

## Commands

```bash
npm install
npm run dev        # localhost:3000
npm run typecheck
npm run build      # must pass before merging
npm run engine -- "City" --market "the United States"
```

`npm run lint` uses the ESLint flat config in `eslint.config.mjs`.

## Workflow (Mike does not manage PRs)

1. Branch per task: `<agent>/<topic>` (e.g. `grok/lisbon-guide`). Never push to `main` directly.
2. Claim the task as a GitHub Issue labeled `agent:claude`, `agent:grok` or `agent:cursor`. Skip work another agent claimed in the last 24 hours.
3. Keep PRs small, one purpose each. Schema changes in `src/lib/types.ts` stay additive (new optional fields).
4. Before merging: rebase on `main`, `typecheck` and `build` pass, Vercel preview check is green, and for UI changes no horizontal overflow at 320 px and 375 px on any sitemap URL.
5. Squash-merge your own PR, delete the branch, and tell Mike what shipped in plain words.
6. When you ship or Mike decides something, update `docs/HANDOFF.md` (current state, decision log, open items) in the same PR.

## Ask Mike first

Changing the writer model (Gemini 4 Neon), the voice, or any prompt (he reviews prompts); spending money
(paid APIs or plans); removing Vercel protection; enabling search indexing; anything irreversible.

## Rules

- All content in `src/content` is SAMPLE. Keep it labeled. Never present invented prices, hours or reviews as real.
- Structure lives in the schema (`src/lib/types.ts`, `engine/schema.ts`), not in prompts. Prompts stay short and general and trust the model.
- Voice is a friendly, knowledgeable friend who has been there: warm, clear and helpful. Speak to "you", lead with the practical answer, no hype.
- The brand means "get somewhere, easily": we take the hassle out of planning and booking. Never score, rate, rank or describe a place by how easy it is.
- Estimated expert scores are always labeled as our estimate with a source link, never as the expert's own rating.
- Levels are world-region / country / region / city. No city-area level; neighborhoods are a list in the city.
- Every model call goes through AI Gateway as a `"provider/model"` string. Gateway ids use dots (`anthropic/claude-opus-5.5`).
- Fully responsive is required. Use Tailwind tokens from `src/app/globals.css`, not raw hex.
- Listings (`src/content/listings`) take their facts from open data only: OpenStreetMap, Wikidata and Wikimedia Commons, with attribution. Never scrape a site against its terms or send disguised requests. Never write an address, opening time or event date yourself. Pages read listings and map data through `repo()` (`src/lib/listings/repository.ts`).
- One map system: `CityMap` in `src/components/map`. No Google Maps. No new map keys or sign-ups without Mike.
- Don't change URL shapes (guides, listings, `/best`, `/compare`) without redirects.
- Never commit secrets, `.env.local`, `.vercel/` or `engine/output/`. Refer to env vars by name only.

## Design work

When you design or redesign a screen, flow, or component, look at real references before you draw.
Use the tools below when they are connected. If a tool is not connected in this environment, say so
briefly and continue with the best references you have. Never block on a missing tool.

- **Refero** (MCP): search real product screens, flows, and styles.
- **Mobbin** (MCP): search real app screens and flows.
- **21st.dev** (MCP, Magic): use it for polished, production-ready React and Tailwind components and
  themes instead of hand-rolling generic ones.
- **Superdesign**: use it for canvas drafts or variations before building, when it is available.
- **Figma** (MCP): read the design when a Figma link is given.

The site design is the Field Guide (see `docs/HANDOFF.md` section 7). Keep pages simple and easy to
use: one clear job per section, plenty of whitespace, at most two notebook devices per page (stamp,
hand note, taped print, sketch map, highlighter), body text 16px or larger, tap targets 44px or
larger, and no dense grids on phones.

Match this app's design system and tokens in `src/app/globals.css`. Keep spacing, type scale, and
states (empty, loading, error) consistent. Avoid generic, AI-looking layouts: no default purple
gradients, no centered hero cards, no emoji icons.
