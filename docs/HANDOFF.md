# Somewhere Easy: handoff for AI coding agents

Last updated: 2026-12-05. Owner: Mike (GitHub `michaeljbarnes`).

This is the full context for any agent (Claude, Grok, Cursor or a human) picking up work on the
Somewhere Easy guide website. Read [`AGENTS.md`](../AGENTS.md) first for the short rules; this
document is the long version with the history and the reasons.

---

## 1. What this is

**Somewhere Easy** is a travel app. **Riva** is Mike's travel agency. This repo is the
**Somewhere Easy guide website**: destination guides that do three jobs at once.

1. **SEO and content.** Every destination gets an "ultimate" guide, split into tab pages that each
   rank on their own (hub and spoke).
2. **A structured source for recommendations.** Each guide is a typed record, so the app, the
   chatbot and Riva advisors can pull answers from the same data ("where should a family with young
   kids go in October?").
3. **A funnel.** A "Chat about this place" button opens the Somewhere Easy planner chatbot. The first
   conversation is free; continuing needs a free account. Riva can later sell the trips.

**The brand angle is ease:** how easy is this trip, and for whom. Pages lead with what the traveler
needs to decide or book.

> **Corrected by Mike, 2026-12-05.** "Somewhere Easy" means "get somewhere, easily": we take the
> hassle out of planning and booking travel. It does **not** mean places are easy. Don't score,
> rate, rank or dial destinations by "ease" in new work. The live pages and the schema still carry
> the older `ease` fields (see section 10).

**Audience:** structure everything for world travelers and multiple languages, but write content in
English for US travelers for now. Only a few fields depend on where the traveler lives (entry rules,
flights, currency); everything else is shared.

**Voice:** "the calm planner." Speak to the traveler as "you". Clear, reassuring, spare. Lead with
the practical answer, then the color. Say plainly when somewhere is hard work or not worth it. No
hype, no clichés. (Mike picked this over "well-traveled friend" and "Riva advisor byline".)

> **Guides redesign brief, 2026-12-05.** Mike described the voice for the guide pages as "a
> friendly, knowledgeable friend who has been there": warm, clear and helpful, with no hype. The
> design directions under `/concepts` are written that way. `AGENTS.md` still says "the calm
> planner"; Mike to confirm whether the friendlier wording replaces it everywhere.

### Where things live

| Thing | Where |
|---|---|
| Website code (this repo) | `github.com/michaeljbarnes/somewhere-easy-web` (private) |
| Mobile app | A **separate** repo. Mike wants web and app kept apart. Not part of this handoff. |
| Live site | https://somewhere-easy-web.vercel.app (behind Vercel login; new Vercel projects are private by default) |
| Vercel | Team "Mike" (`team_Ys5V5CjvA90jIZMG9Jn6cVG0`), project `prj_t8HJBR3VPWc6MSk1nDYz4IhsQ6qs`. Git-linked: a push to `main` deploys production; every branch gets a preview deploy. |
| Planning docs (Claude Docs, may need Mike to share) | Guide framework: https://claude.ai/artifact/RNmqz6a29cRpyzxKScNjNV · Engine prompts and field list: https://claude.ai/artifact/NgWtWZ4XXWBcv5Efve58jR · Ultimate guide data and page design: https://claude.ai/artifact/7v3mvjRtkCPEpvgKAtZNvh |

Ignore any "search provider" or "shopping" discussion you may find in Mike's other notes. That was a
different project.

---

## 2. Current state (2026-12-05)

Shipped and deployed (PRs 1 to 4, all merged to `main`):

- **Guides.** Full sample guides for **Rome** and **London**, each with 10 tabs on their own URLs:
  Overview, When to go, Things to do, Events, Stay, Food, Getting around, Costs, Safety, Reviews.
  Example: `/guides/europe/italy/rome/when-to-go`. Hub pages for Europe, Italy and the UK. Short
  "coming soon" records for Florence, Venice, Paris and others so hubs and rankings have content.
- **Key-facts strip** at the top of each guide: overall rating (tap for the category breakdown),
  rank badge ("#1 place to visit in Italy", links to the ranking), best months, mid budget in local
  currency with a currency switcher, flight time from the airport the reader picks (plus drive time
  when close), days needed.
- **US advisory** sits at the top of the Safety tab. It shows as a banner on Overview only at
  Level 3 or 4.
- **Rankings** at `/best` and `/best/[slug]`: by place within a hub, by traveler type, by month.
- **Reviews.** Traveler reviews with 1 to 5 category ratings and trip context (traveler type, month,
  days, verified badge). Expert reviews labeled either "Estimated by us" (we scored their published
  review) or "Their own score" (claimed).
- **Planner chat** (`/api/chat`, `ChatPanel`). Model switch in the panel between **Gemini 4 Neon**
  and **GPT 6.2 Sol**; each answer is labeled with the model that wrote it. Mike is comparing the
  two. Sign-up gate is turned off on Vercel for testing. **Live chat has not been verified end to
  end** (the cloud agent could not POST to the protected site).
- **Comparisons.** `/compare/rome-vs-london` (place vs place) and
  `/compare/neighborhoods/rome-monti-vs-london-shoreditch` (neighborhood vs neighborhood, same city
  or across cities). Every pair is a static page. Entry points: header, guide Overview, Stay tab.
- **Content engine** (`engine/`), a CLI that drafts a guide with several models. Not yet run for
  real content.
- **Responsive.** Checked at 320 and 375 px with no sideways scrolling on any page. Wide tables
  turn into stacked cards on phones.
- **SEO basics.** Metadata, breadcrumbs, `sitemap.xml`. **Indexing is blocked on purpose** (robots
  disallow and `robots: { index: false }` in the layout) because all content is sample data.
- **Pull request checks.** GitHub Actions runs `npm ci`, `npm run typecheck`, and `npm run build`
  on pull requests (`.github/workflows/pr-checks.yml`).
- **ESLint.** `npm run lint` uses a flat config (`eslint.config.mjs`) and does not prompt.

**Design directions for the guide pages (for Mike to choose from; not linked from the live site).**

- `/concepts` lists three directions, each a working copy of the guides on the same sample content
  and URL shapes: `/concepts/1` **The Sunday Supplement** (type-led magazine), `/concepts/2`
  **The Field Guide** (illustration-led notebook with sketch maps), `/concepts/3` **The Postcard**
  (photo-led, dark page). Each has the home page, hubs, full guides with one URL per chapter,
  short "in brief" guides, Rome vs London as a written comparison, a small "Chat with us about
  Rome" invitation, and the chat and sign-up screens restyled.
- These are the **content guides**, not the trip-planning app. No scores or rankings by "ease":
  the concepts never show the `ease` fields or the reviewers' ease category.
- Code: `src/app/concepts/_shared/` (sentences built from the sample records, the photo library
  with credits, sketch-map data, the chat hook) plus one folder per direction. Their tokens are in
  `src/app/concepts/concepts.css`. `src/components/SiteShell.tsx` leaves the live header and
  footer off `/concepts/*`. Concept pages are `noindex` with a canonical to the live URL.
- The live pages are untouched: all 138 sitemap URLs render pixel-for-pixel the same as `main` at
  375 and 1280 px.
- Photographs are freely licensed stand-ins (74 from Wikimedia Commons, 2 from Unsplash), loaded
  from where they are published and credited on the page and at `/concepts/credits`.

**All content in `src/content` is SAMPLE.** Prices, reviews, expert names and scores are
placeholders until the fact check and Riva advisor review.

---

## 3. Stack and architecture

- **Next.js 15** (App Router), **React 19**, **TypeScript 5.8**, **Tailwind CSS 4** (CSS-first config
  in `src/app/globals.css` via `@theme`), **Vercel AI SDK v5** (`ai`), **zod** for engine schemas.
- No database yet. Content is typed TypeScript records compiled into the build. Nearly every page
  is statically generated (`generateStaticParams`). The only dynamic route is `/api/chat`.
- All model calls go through **Vercel AI Gateway**. A model is just a `"provider/model"` string; no
  provider SDKs. Gateway ids use **dots**: `anthropic/claude-opus-5.5`, not dashes.
- Reader preferences (currency, home airport) live in `localStorage` via `src/components/Prefs.tsx`.
- No accounts, no Supabase yet. "Accounts later" is the plan.

### Repo map

```
engine/                     Content engine CLI (research -> write -> check -> revise)
  models.ts                 Which model does each step (env-overridable)
  prompts.ts                Short, general prompts. Mike reviews these.
  schema.ts                 zod schema of what the writer fills (GuideDraft, CheckResult)
  run.ts                    The pipeline; writes engine/output/<slug>.json (gitignored)
src/
  app/
    page.tsx                Home
    guides/page.tsx         All guides
    guides/[...slug]/       Guide pages. /guides/<world-region>/<country>/[<region>/]<city>/[<tab>]
    best/                   Ranking pages
    concepts/               Design directions for the guide pages (1, 2, 3 and _shared). Not linked from the live site.
    compare/                Place vs place, and neighborhoods/ for neighborhood vs neighborhood
    api/chat/route.ts       Planner chat (streams text from the gateway)
    signup/page.tsx         Placeholder sign-up screen
    sitemap.ts, robots.ts   SEO (robots blocks everything for now)
    layout.tsx, globals.css Shell, theme tokens
  components/               ChatPanel, KeyFacts, tabs, CompareTable, Money, Stars, Prefs, Chrome (header/footer/sample banner) ...
  content/
    destinations/hubs.ts    World regions, countries, short "coming soon" cities
    destinations/rome.ts    Full sample guide
    destinations/london.ts  Full sample guide
    places.ts               Place records (sights, food, tours ...) linked by destination slug
  lib/
    types.ts                THE SCHEMA: Destination, Place, reviews, tabs, traveler types
    content.ts              Registry: getDestination, ancestry, guidePath, placesFor, isFullGuide
    rankings.ts             Ranking pages and rank badges
    ratings.ts              Blends expert and traveler scores
    compare.ts              Pair URLs and lookups for comparisons
    geo.ts                  Home airports, flight and drive time estimates
    currency.ts             SAMPLE exchange rates and money formatting
    chatModels.ts           Chat model options and default
    site.ts                 SITE_URL, SITE_NAME
```

### How a destination becomes pages

1. Add a `Destination` record (and its `Place` records) under `src/content`.
2. Register it in `src/lib/content.ts` (`destinations` array).
3. `parent` sets the URL path and breadcrumbs. `alsoIn` adds it to other groups.
4. `isFullGuide(d)` is true when it has `ease`, `months` and `budget`; full guides get all tabs,
   others render as short pages.
5. Rankings, comparisons and the sitemap pick it up automatically.

---

## 4. Content schema

The schema lives in `src/lib/types.ts`. **Structure lives in the schema, not in prompts.**

- **Levels:** `world-region` / `country` / `region` / `city`. Decided: **no city-area level.**
  Neighborhoods stay a list inside the city record (even for New York).
- **Destination** fields: identity (`slug`, `name`, `level`, `parent`, `alsoIn`, `coordinates`,
  `currency`), the pitch (`summary`, `whyGo`, `goodFor`, `notFor`), `ease` (overall plus arrival,
  getting around, language, safety, accessibility, planning, each a score and a note),
  `travelerFit`, `months` (12 entries, Jan first: rating, temps, rain days, crowds, prices, note),
  `daysNeeded`, `budget` tiers (per person per day, local currency), `everydayPrices`,
  `gettingThere` (airports, `directFrom` by US airport code, transfers, entry rules with `asOf`),
  `gettingAround`, `neighborhoods`, `itineraries`, `dayTrips`, `events`, `food`, `practical`,
  `advisory` (level 1 to 4 with `asOf`), `topDestinations`, `expertReviews`, `travelerReviews`,
  `lastVerified`, `sources`.
- **Place** fields: `id`, `destination`, `neighborhood`, `category`, `tier`
  (`must-see` / `worth-it` / `interest`), `description`, `why`, `priceLevel` (0 = free),
  `timeNeeded`, `bookAhead`, `kidFriendly`, `rainyDay`, `stepFree`, `tags`, `coordinates`,
  `bookingUrl`.
- **Traveler types:** solo, couple, young-kids, teens, friends, limited-mobility,
  first-trip-abroad, luxury, budget.
- **Rating categories (1 to 5):** atmosphere ("how did the place look and feel?", Mike's pick),
  ease, things to do, food and drink, value, safety, crowds, weather, friendliness, plus overall.
- **Overall rating** (`src/lib/ratings.ts`): experts and travelers blend 50/50; travelers gain
  weight as their count passes five, capped at 80%.

### Review rules (do not break)

- An estimated expert score is **never** shown as the expert's own rating. It is always labeled
  "estimated by Somewhere Easy from their review" with a link to the source. Experts can claim and
  correct their entry. (FTC fake-review rules make this matter.)
- Riva advisor reviews must disclose that Riva sells the trip.
- Google and Tripadvisor reviews may be shown live via their APIs but not copied into our records.

### Other content decisions

- **No guide per hotel.** Recommended hotels are `Place` records (category `hotel`); "where to
  stay" roundups by neighborhood and traveler type; full hotel pages only where Riva has
  first-hand knowledge.
- **Topic guides** (planned, not built), seven sections: When to go, Who's traveling, Easy travel,
  Compare, Trip styles and interests, Where to stay, Plan and book. Priority roughly in that order.
- **Wave 1:** about 20 destinations, London first. Rome and London are the samples.
- **Riva advisors review** content before publish.

---

## 5. Content engine and models

`npm run engine -- "Lisbon" --market "the United States" [--facts facts.json]`

Pipeline (`engine/run.ts`): **research** (notes, gaps, what changes often) → **write** (fills the
`GuideDraft` zod schema) → **check** (a different model flags issues as fix / verify / style) →
**revise** (writer fixes "fix" and "style" issues). Output is `engine/output/<slug>.json` for an
editor, with a `toVerify` list. **Nothing publishes automatically.** Data feeds (weather,
advisories, flights, prices) are meant to fill the numbers; the models write the words.

| Step | Default model | Env var |
|---|---|---|
| Research | `anthropic/claude-opus-5.5` | `ENGINE_MODEL_RESEARCH` |
| Write (and revise) | `google/gemini-4-neon` | `ENGINE_MODEL_WRITE` |
| Check | `anthropic/claude-opus-5.5` | `ENGINE_MODEL_CHECK` |
| Light jobs (translation, summaries) | `anthropic/claude-haiku-5.5` | `ENGINE_MODEL_LIGHT` |

- **Gemini 4 Neon as the writer is Mike's choice.** Confirm with him before changing it.
- Checking with a different model than the writer is deliberate: one model's blind spots get
  caught by another.
- The engine output does not yet map into `Destination` records automatically. That importer is an
  open item.

### Chat models

`src/lib/chatModels.ts`: `neon` = `google/gemini-4-neon` (default), `sol` = `openai/gpt-6.2-sol`.
The browser sends a key; the server only accepts keys in `CHAT_MODELS`. `CHAT_MODEL` env var
overrides the default. Mike has not picked a winner yet.

### Prompt style (Mike's standing rule)

Keep prompts **short and general**. Say the goal, the audience and what good looks like, then trust
the model. No long checklists or exhaustive specifics; they go stale. Put structure in the schema.
Add a line only when real output shows a gap. **Mike reviews prompt changes** (call them out in your
summary).

---

## 6. Setup, environment and deploy

```bash
npm install
npm run dev          # http://localhost:3000
npm run typecheck    # tsc --noEmit
npm run build        # must pass before you merge
npm run engine -- "City" --market "the United States"
```

`npm run lint` uses the ESLint flat config in `eslint.config.mjs` (Next.js core web vitals and TypeScript). It does not prompt.

### Environment variables (names only; never commit values)

| Name | Where | What it does |
|---|---|---|
| `AI_GATEWAY_API_KEY` | `.env.local` for local dev | Lets chat and engine call the gateway. Not needed on Vercel (OIDC). |
| `VERCEL_OIDC_TOKEN` | Set by Vercel automatically, or by `vercel env pull` | Gateway auth on Vercel |
| `CHAT_MODEL` | optional | Override the default chat model id |
| `ENGINE_MODEL_RESEARCH`, `ENGINE_MODEL_WRITE`, `ENGINE_MODEL_CHECK`, `ENGINE_MODEL_LIGHT` | optional | Override engine models |
| `NEXT_PUBLIC_CHAT_GATE` | Vercel (currently `off`) | `off` disables the sign-up gate for testing. **Remove before launch.** |
| `NEXT_PUBLIC_SITE_URL` | optional | Canonical URL; defaults to `https://somewhereeasy.com` |

Copy `.env.example` to `.env.local`. `.env*` files are gitignored.

### Deploy

- Vercel is linked to the GitHub repo. **Merging to `main` deploys production.** Each pushed branch
  gets a preview deployment and a Vercel status check on its PR.
- The site is behind Vercel Authentication. Agents without a Vercel login can't load it directly;
  with the Vercel MCP, use `web_fetch_vercel_url` or a shareable link. Don't turn protection off
  without Mike.
- If chat fails live, check Vercel runtime logs first; the likely cause is AI Gateway not enabled or
  billed for the team.

### Responsive check (required for UI changes)

Mike requires the site to be fully responsive. Before merging UI work, load every sitemap URL at
320 px and 375 px wide (Playwright works well) and confirm no horizontal overflow
(`document.documentElement.scrollWidth <= innerWidth`). Wide tables become stacked cards on phones.

---

## 7. Conventions

- **TypeScript strict**; keep types in `src/lib/types.ts` when they're part of the content model.
- **Server components by default.** `"use client"` only where there's state (chat, prefs, pickers).
- **Tailwind 4 tokens** from `globals.css`: `paper`, `card`, `ink`, `muted`, `line`, `sea`,
  `sea-soft`, `sun`, `sun-soft`, `alert`, `alert-soft`; serif headings, sans body. Use tokens, not
  raw hex.
- **URLs are content.** Guide tabs, rankings and compare pairs are static, readable URLs for SEO.
  Don't change a URL shape without a redirect.
- **Sample content stays labeled.** Keep `SAMPLE` comments and the sample banner until content is
  fact checked. Don't present invented prices, hours or reviews as real.
- **Never invent numbers in prompts or chat.** Chat system prompt tells the model not to invent
  prices or hours not in the guide.
- **User-facing copy** follows the calm planner voice: plain, short, "you".
- **Keep changes small** and one purpose per PR.
- Don't commit secrets, `.env.local`, `.vercel/` or `engine/output/`.

---

## 8. How agents work together (Claude, Grok, Cursor)

Mike does **not** want to manage PRs or merging. Agents own their work end to end.

1. **Branch per task**, named `<agent>/<short-topic>`, e.g. `grok/lisbon-guide`,
   `cursor/compare-mobile-fix`, `claude/topic-guides`. Never commit directly to `main`.
2. **Claim before you start.** Open (or comment on) a GitHub Issue for the task with a label
   `agent:claude`, `agent:grok` or `agent:cursor`. If an issue is already claimed by another agent
   and has activity in the last 24 hours, pick something else. The open items in section 10 are the
   backlog; turn one into an issue when you pick it up.
3. **Stay in your lane.** Avoid editing files another open PR is changing unless that's the task.
   `src/lib/types.ts` is shared by everything: keep schema changes additive (new optional fields),
   and say so in the PR title.
4. **Before merging:** rebase on latest `main`, run `npm run typecheck` and `npm run build`, do the
   responsive check for UI changes, and wait for the Vercel preview check to pass.
5. **Merge your own PR** (squash) once it's green. Delete the branch. Tell Mike the outcome in plain
   words (what shipped, link), not the PR mechanics.
6. **Record decisions.** If Mike decides something, add a dated line to section 9 of this file in
   the same PR. Update section 2 (current state) and section 10 (open items) when you ship.
7. **Ask Mike only for real decisions:** anything that changes the product's goals, the writer
   model, the voice, prompts (he reviews them), spending money (paid APIs, plans), removing Vercel
   protection, enabling search indexing, or anything irreversible.
8. **Instruction files.** `AGENTS.md` is the single source of rules. `CLAUDE.md` and
   `.cursor/rules/somewhere-easy.mdc` just point to it. Change rules in `AGENTS.md` only.

---

## 9. Decision log

| Date | Decision |
|---|---|
| 2026-12-04 | Build destination guides as SEO plus structured data for app and Riva. |
| 2026-12-04 | Levels: world region / country / region / city. No city-area level; neighborhoods are a list in the city. |
| 2026-12-04 | Voice: the calm planner. |
| 2026-12-04 | Prompts short and general; structure in the schema; Mike reviews prompts. |
| 2026-12-04 | Structure for world travelers and many languages; content in English for US travelers for now. |
| 2026-12-04 | Multi-model engine on Vercel AI Gateway. Gemini 4 Neon writes; Claude Opus researches and checks; Claude Haiku for light jobs. |
| 2026-12-04 | Reviews: traveler category ratings plus "expert reviews" (estimated scores always labeled, claimable). "Atmosphere" chosen as a category. |
| 2026-12-04 | Top strip shows Overall rating (not Ease), rank badge, local-currency budget with switcher, flight time from the reader's airport. US advisory moved to Safety tab. Ranking pages added. |
| 2026-12-04 | "Chat about this" button; first conversation free, then free sign-up. |
| 2026-12-04 | No guide per hotel; place records plus "where to stay" roundups. |
| 2026-12-04 | Website in its own repo, separate from the mobile app. Must be fully responsive. |
| 2026-12-05 | Agents merge their own PRs; Mike doesn't manage PRs. |
| 2026-12-05 | Chatbot: test both Gemini 4 Neon and GPT 6.2 Sol side by side before picking. |
| 2026-12-05 | Comparisons: city vs city and neighborhood vs neighborhood. |
| 2026-12-05 | Hand off to Grok and Cursor alongside Claude; this doc and AGENTS.md added. |
| 2026-12-05 | This website is the content guides people find on Google and read. The trip-planning app is separate: no planners, boards, trip drafts or itinerary builders here. The planner chat is only a light invitation on guide pages. |
| 2026-12-05 | "Somewhere Easy" means "get somewhere, easily" (we take the hassle out of planning and booking). Never score, rate, rank or dial destinations by "ease". |
| 2026-12-05 | Voice for the guide pages: a friendly, knowledgeable friend who has been there. Warm, clear and helpful, no hype. |
| 2026-12-05 | Design work starts from real references. Three directions for the guide pages built at `/concepts/1` to `/concepts/3` for Mike to choose from. |

---

## 10. Open items and next steps

Rough priority. Turn one into a GitHub Issue when you pick it up.

**Verify and stabilize**
- [ ] Verify the live chat end to end for both models (needs a logged-in browser or Vercel MCP);
      check runtime logs if it errors; confirm AI Gateway is enabled for the team.
- [x] GitHub Actions runs `npm ci`, `typecheck` and `build` on pull requests
      (`.github/workflows/pr-checks.yml`).
- [x] Add an ESLint config (flat config) so `npm run lint` works.

**Content**
- [ ] Run the engine for real on London and Rome; build an importer that turns
      `engine/output/*.json` into `Destination` and `Place` records for editor review.
- [ ] Wave 1: about 20 destinations, London first.
- [ ] Data feeds to fill numbers: State Department advisories, CDC notices, climate (Open-Meteo
      needs the paid Professional plan for commercial use), events (Ticketmaster or PredictHQ), tours
      (Viator), prices (Numbeo), exchange rates, Wikidata and OpenStreetMap for place seeds. Check
      licensing and ask Mike before paying.
- [ ] Riva advisor review step before publish.
- [ ] Move content out of TS files into a database or CMS once volume grows (Supabase is the likely
      pick when accounts arrive; confirm with Mike).

**Product**
- [ ] Topic guides (seven sections in section 4), starting with When to go and Who's traveling.
- [ ] More ranking pages (by budget, things to do within a destination).
- [ ] Accounts and real sign-up; carry the first chat over after sign-up.
- [ ] Server-side chat limits and rate limiting by IP (`TODO` in `src/app/api/chat/route.ts`).
- [ ] Chat tool use (e.g. Maps grounding) once a chat model is picked.
- [ ] Riva call to action on guide pages (Mike hasn't decided placement).
- [ ] Multi-language URLs later (structure is ready; content is English only).

**Guide design (after Mike picks a direction)**
- [ ] Mike picks one of the three directions under `/concepts` (or a mix). Then move it onto the
      live guide, hub and compare routes and delete `/concepts`.
- [ ] Licensed or commissioned photography, hosted by us. The concept photos are stand-ins loaded
      straight from Wikimedia Commons and Unsplash, which can be slow or rate limited.
- [ ] Take "ease" out of the live pages, rankings and the guide data the chat receives. The schema
      still has `ease` (and `isFullGuide` depends on it), so plan the change with Mike.
- [ ] Real editorial copy. The "note from us" and the Rome vs London prose in the concepts only
      restate the sample records in sentences; they are labeled as samples.
- [ ] Confirm the voice wording in `AGENTS.md` and the chat prompt with Mike (he reviews prompts).

**Before launch**
- [ ] Replace all sample content and the sample banner.
- [ ] Live exchange rates in `src/lib/currency.ts`; licensed climate source.
- [ ] Remove `NEXT_PUBLIC_CHAT_GATE=off` from Vercel.
- [ ] Flip `src/app/robots.ts` and the layout `robots` setting to allow indexing (ask Mike).
- [ ] Custom domain (`somewhereeasy.com` is the assumed canonical) and remove Vercel protection
      (ask Mike).

**Open questions for Mike** (record answers in section 9)
- Which design direction for the guide pages: 1, 2, 3 or a mix?
- Which chat model wins (Neon or Sol)?
- Where should the Riva call to action go, and how much agent review time per guide?
- Which CMS or database for content long term?
