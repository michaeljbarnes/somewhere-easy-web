# Somewhere Easy: handoff for AI coding agents

Last updated: 2026-12-06. Owner: Mike (GitHub `michaeljbarnes`).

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
3. **A funnel.** A small "Want us to plan this for you?" invitation at the end of a guide page
   opens the Somewhere Easy planner chat. The first conversation is free; continuing needs a free
   account. Riva can later sell the trips.

**This site is the content guides** people find on Google and read. The trip-planning app is
separate: no planners, boards, trip drafts or itinerary builders here.

**The brand:** "Somewhere Easy" means "get somewhere, easily". We take the hassle out of planning
and booking travel. It does **not** mean places are easy. Never score, rate, rank or describe a
place by how easy it is. (Mike, 2026-12-05. The first build read the name as "how easy is this
trip" and gave each place an ease score; the pages and the chat no longer use it. The schema still
has the `ease` field, see section 4.)

**Audience:** structure everything for world travelers and multiple languages, but write content in
English for US travelers for now. Only a few fields depend on where the traveler lives (entry rules,
flights, currency); everything else is shared.

**Voice:** a friendly, knowledgeable friend who has been there. Warm, clear and helpful. Speak to
the traveler as "you" and lead with the practical answer, then the color. Say plainly when
something isn't worth it. No hype, no clichés. (Mike, 2026-12-05. This replaces "the calm planner"
from the first build. The chat prompt and the engine prompts still use the old phrase; Mike reviews
prompt changes, see section 10.)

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

## 2. Current state (2026-12-06)

**The site design is the Field Guide.** Mike picked it from three directions on 2026-12-05 (the
other two, and the `/concepts` routes, are deleted). It is an illustrated notebook: a pale sea
background, one sheet of paper per page, navy ink, a narrow heavy grotesque for names, a typewriter
for labels, and a few notebook devices (a rubber stamp, a handwritten note, a taped print, a sketch
map, a highlighter stroke). Section 7 has the rules.

- **Home** (`/`). "Get somewhere, easily." A sketch map of Europe with the places we cover, then
  three short lists: full guides, countries, one comparison. Home to a country to a city to a tab
  is one tap each.
- **Guides.** Full sample guides for **Rome** and **London**, each with 10 pages on their own URLs:
  Overview, When to go, Things to do, Events, Stay, Food, Getting around, Costs, Safety, Reviews.
  Example: `/guides/europe/italy/rome/when-to-go`. Each page asks one question in its heading
  ("When is the best time to go to Rome?") and answers it in the first sentence. A sticky row of
  tabs moves between them, with Previous and Next at the foot of each page.
- **Hubs** for Europe, Italy, the UK, France and Portugal: a sketch map with numbered pins and the
  places as a plain list. **Short "in brief" pages** for Florence, Venice, Paris and the others
  that don't have a full guide yet.
- **Comparisons.** `/compare/london-vs-rome` (place vs place) and
  `/compare/neighborhoods/rome-monti-vs-london-shoreditch` (neighborhood vs neighborhood). A pair
  is written as questions ("Which is kinder to your budget?") with each place's answer and a short
  "our take", then "So, which one?". No score tables. Every pair is a static page.
- **Rankings** at `/best` and `/best/[slug]`: by place within a hub, by traveler type, by month.
  Plain numbered lists. They are ordered by the sample reviews, traveler fit and month ratings,
  never by ease.
- **Reviews.** Traveler reviews with trip context (traveler type, month, days, verified or not).
  Expert reviews say either "Our estimate: N out of 5" (we worked it out from their published
  review; it is not the expert's own rating) or "The expert's rating" (claimed).
- **Planner chat** (`/api/chat`, `src/components/Chat.tsx`). A small invitation at the end of
  guide, hub and home pages opens the chat in a dialog (full screen on phones, a side panel on
  wider screens). Model switch between **Gemini 4 Neon** and **GPT 6.2 Sol**; each answer is
  labeled with the model that wrote it. Mike is comparing the two. After the first conversation
  the dialog shows the sign-up gate, which links to `/signup`. The gate is turned off on Vercel
  for testing. **Live chat has not been verified end to end** (the cloud agent could not POST to
  the protected site). The guide data sent to the model no longer carries ease scores.
- **Photos.** 65 freely licensed photographs from Wikimedia Commons, loaded from Wikimedia's image
  server, credited beside each one and listed at `/credits`. Where we have no licensed picture the
  page shows a dashed "Photo to come" square and says so (today: the Curry dish on London Food).
- **Not shown any more:** the key-facts strip with the overall rating and rank badge, the currency
  and home-airport switchers (prices show the local amount with an approximate dollar figure;
  flight times are listed for US airports), star and dot score tables, and every ease score.
- **Content engine** (`engine/`), a CLI that drafts a guide with several models. Not yet run for
  real content.
- **Responsive and accessible.** Checked at 320 and 375 px with no sideways scrolling on any
  sitemap URL. Body text is 16px or larger, anything tappable is at least 44px, and the axe scan
  (WCAG 2.2 A and AA) is clean on every URL.
- **SEO basics.** Metadata, breadcrumbs, JSON-LD and `sitemap.xml` are unchanged by the redesign.
  **Indexing is blocked on purpose** (robots disallow and `robots: { index: false }` in the
  layout) because all content is sample data.
- **Pull request checks.** GitHub Actions runs `npm ci`, `npm run typecheck`, and `npm run build`
  on pull requests (`.github/workflows/pr-checks.yml`).
- **ESLint.** `npm run lint` uses a flat config (`eslint.config.mjs`) and does not prompt.

**All content in `src/content` is SAMPLE.** Prices, reviews, expert names and scores are
placeholders until the fact check and Riva advisor review. A few sample lines still call a place
easy or hard; pages show a reworded copy (`src/lib/shown.ts`) and the records themselves are
untouched, so page titles and descriptions are exactly as before.

---

## 3. Stack and architecture

- **Next.js 15** (App Router), **React 19**, **TypeScript 5.8**, **Tailwind CSS 4** (CSS-first config
  in `src/app/globals.css` via `@theme`), **Vercel AI SDK v5** (`ai`), **zod** for engine schemas.
- No database yet. Content is typed TypeScript records compiled into the build. Nearly every page
  is statically generated (`generateStaticParams`). The only dynamic route is `/api/chat`.
- All model calls go through **Vercel AI Gateway**. A model is just a `"provider/model"` string; no
  provider SDKs. Gateway ids use **dots**: `anthropic/claude-opus-5.5`, not dashes.
- Pages read guide records through `src/lib/shown.ts` (the display copy). Metadata, JSON-LD, the
  sitemap and the chat read them from `src/lib/content.ts` as written.
- The sentences on a page are built from the records in `src/lib/editorial.ts` and
  `src/lib/compareStory.ts`. They restate the record; they add no facts.
- The chat keeps one conversation per guide in `sessionStorage` and remembers that the free
  conversation was used in `localStorage`.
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
    compare/                Place vs place, and neighborhoods/ for neighborhood vs neighborhood
    credits/page.tsx        Photo and map credits (noindex, not in the sitemap)
    api/chat/route.ts       Planner chat (streams text from the gateway)
    signup/page.tsx         Placeholder sign-up screen
    sitemap.ts, robots.ts   SEO (robots blocks everything for now)
    layout.tsx, globals.css Shell, fonts, theme tokens
  components/
    kit.tsx                 The design's small parts: type classes, Sheet, Part, Rows, Facts, Stamp, Note, Print
    Chrome.tsx              Sample banner, header, footer, breadcrumbs, the tab row
    chapters.tsx            The body of each guide tab
    SketchMap.tsx, Pic.tsx  Sketch maps; photographs with their credit
    Chat.tsx, AskUs.tsx     The chat invitation, the chat dialog and the sign-up gate
    usePlannerChat.ts       Chat state (messages, free-conversation limit, streaming)
    SignupForm.tsx, ComparePicker.tsx, TabScroller.tsx, RichText.tsx
  content/
    destinations/hubs.ts    World regions, countries, short "coming soon" cities
    destinations/rome.ts    Full sample guide
    destinations/london.ts  Full sample guide
    places.ts               Place records (sights, food, tours ...) linked by destination slug
  lib/
    types.ts                THE SCHEMA: Destination, Place, reviews, tabs, traveler types
    content.ts              Registry: getDestination, ancestry, guidePath, placesFor, isFullGuide
    shown.ts                The records as pages show them (rewords sample lines that call a place easy)
    editorial.ts            Sentences and lists built from a record, for the guide pages
    compareStory.ts         A comparison written as questions and answers
    photos.ts               The photo library: Wikimedia Commons files, captions, authors, licenses
    maps.ts, pins.ts        Sketch-map outlines (Natural Earth, OpenStreetMap rivers) and pins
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
- **`ease` is no longer shown or sent to the chat.** The field is still in the schema and
  `isFullGuide` still depends on it. Pages use only the short practical notes that sit beside each
  score ("Good to know"); reviewers' ease scores are left out. Removing the field is a schema
  change to plan with Mike (section 10).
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
- **Tailwind 4 tokens** from `globals.css`: `sea` (page), `shoal`, `land` (paper), `ink`, `soft`
  (secondary text), `pencil` (dashed rules), `sun` (highlighter, hover), `stamp` (red), `moss`,
  `tape`. Fonts: `font-display` (Bricolage Grotesque, the reading face and the big names),
  `font-type` (Courier Prime, labels and captions), `font-hand` (Shantell Sans, the odd note).
  Use tokens, not raw hex. Shared classes and parts are in `src/components/kit.tsx`.
- **The Field Guide rules (Mike: simple, not cluttered, easy to use).**
  - One sheet of paper per page, made of sections that each do one job, with plenty of space
    between them. On a phone everything is one column: no dense grids.
  - At most **two notebook devices per page**: stamp, handwritten note, taped print, sketch map,
    highlighter. Most pages use a highlighter on the first sentence and one taped print.
  - Body text is 16px or larger (17 to 18px in practice). Labels and captions are 14px, never
    smaller. Anything you can tap is at least 44px tall and wide.
  - Each guide page has one H1, written as the question it answers, and the answer comes first.
  - Photographs: Wikimedia Commons or another properly licensed source, credited beside the
    picture and listed at `/credits`. No scraping, no disguised or evasive requests to any site,
    no datasets outside their terms. No good legitimate picture: use the "Photo to come"
    placeholder and say so.
- **URLs are content.** Guide tabs, rankings and compare pairs are static, readable URLs for SEO.
  Don't change a URL shape without a redirect.
- **Sample content stays labeled.** Keep `SAMPLE` comments and the sample banner until content is
  fact checked. Don't present invented prices, hours or reviews as real.
- **Never invent numbers in prompts or chat.** Chat system prompt tells the model not to invent
  prices or hours not in the guide.
- **User-facing copy** follows the voice in section 1: a friendly, knowledgeable friend who has
  been there. Plain, short, "you".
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
| 2026-12-05 | Mike picked Cursor's Direction 2, **The Field Guide**, as the winner and the site design. In his words: "Neon, Muse and Grok are out." Directions 1 and 3 and the `/concepts` routes are deleted. |
| 2026-12-05 | Keep the design simple, not cluttered, and easy to use: notebook devices at most one or two per screen, one clear job per section, plenty of whitespace, body text 16px or larger, tap targets 44px or larger, no dense grids on phones, and dead-simple navigation from Home to a country, a city and its tabs. |
| 2026-12-05 | The chat no longer receives ease scores. The voice in `AGENTS.md` is the friendly, knowledgeable friend, not "the calm planner". Places are never scored by ease. |
| 2026-12-05 | Photos: only Wikimedia Commons or other properly licensed sources, credited. Never disguised or automated-evasion requests to any site, and never datasets outside their terms. If there is no good legitimate image, use a tasteful placeholder and note it. |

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

**Guide design (the Field Guide is live on every route)**
- [ ] Mike reviews the chat prompt and the engine prompts: both still say "calm planner"
      (`src/app/api/chat/route.ts`, `engine/prompts.ts`). Suggested wording is the voice line in
      `AGENTS.md`. Don't change a prompt without him.
- [ ] Old wording left in SEO metadata, because Mike asked for the metadata to stay exactly as it
      was. Decide and fix together:
      - The site's default title ("calm, clear travel guides") and description ("how to make it
        easy") in `src/app/layout.tsx`.
      - The `/compare` index and all 28 place-pair descriptions promise "ratings ... ease", which
        the pages no longer show (`src/app/compare/page.tsx`, `src/app/compare/[pair]/page.tsx`).
      - Page descriptions that come from sample summaries: London (all ten pages), the Italy and
        Portugal hubs and the Amalfi Coast.
- [ ] Rewrite the sample lines that call a place easy or hard in `src/content` (nine lines, listed
      in `src/lib/shown.ts`), then delete the rewording table. Pages already show reworded copies;
      the descriptions above and the chat's guide data still read the lines as written.
- [ ] Remove `ease` from the schema (`src/lib/types.ts`, `engine/schema.ts`) and from
      `isFullGuide`. Not additive, so plan it with Mike.
- [ ] Licensed or commissioned photography, hosted by us. Today's photos load straight from
      Wikimedia Commons, which can be slow or rate limited. One dish (Curry, London) has no photo.
- [ ] Real editorial copy. The "From us at Somewhere Easy" notes on the Rome and London overviews
      and the comparison prose only restate the sample records in sentences.
- [ ] Decide whether to bring back a currency or home-airport choice. The redesign shows local
      prices with approximate dollars and lists flight times from US airports.

**Before launch**
- [ ] Replace all sample content and the sample banner.
- [ ] Live exchange rates in `src/lib/currency.ts`; licensed climate source.
- [ ] Remove `NEXT_PUBLIC_CHAT_GATE=off` from Vercel.
- [ ] Flip `src/app/robots.ts` and the layout `robots` setting to allow indexing (ask Mike).
- [ ] Custom domain (`somewhereeasy.com` is the assumed canonical) and remove Vercel protection
      (ask Mike).

**Open questions for Mike** (record answers in section 9)
- Which chat model wins (Neon or Sol)?
- Where should the Riva call to action go, and how much agent review time per guide?
- Which CMS or database for content long term?
