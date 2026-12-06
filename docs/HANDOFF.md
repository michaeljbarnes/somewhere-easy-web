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
- **Listings: a guide page for every place.** Rome and London each have a full list of things to
  do, places to eat and drink, places to stay and yearly events (370 listings: Rome 73, 57, 28
  and 23; London 76, 56, 34 and 23). Three kinds of page, all hanging off the city guide:
  - **Full list** (`/guides/europe/italy/rome/things-to-do/all`, and the same under `food`,
    `where-to-stay` and `events`). Filters for kind, neighborhood, price, "good for", open now,
    free and (for events) month; sort by our picks, name or price; 20 to a page; a list or map
    view. Every choice is in the address (`?type=museum&area=monti&sort=name&view=map&page=2`),
    so a filtered list can be shared. On a phone the filters open in a sheet from the bottom with
    one "Show N results" button. All of it works without JavaScript.
  - **One listing** (`/guides/europe/italy/rome/things-to-do/pantheon`): the photo, our take,
    good to know, hours and price, where it is with a small map, what is close by, and the
    "Want us to plan this?" chat invitation. JSON-LD is `TouristAttraction` (or `Museum`, `Park`
    and so on), `Restaurant` and its relatives, `LodgingBusiness`, or `Event` with a yearly
    schedule and no made-up date.
  - **City search** (`/guides/europe/italy/rome/search?q=carbonara`): one box that looks across
    all four lists. It is on the city Overview and on every full list.
  - The guide tabs keep their short curated lists. Each pick now links to its listing page, each
    tab ends with "See all N ... in Rome", and Things to do has "Walks we'd take".
  - **Sample and unverified.** The places are real. The words are ours and not fact checked.
    Positions, addresses, opening hours and stations are from OpenStreetMap; some positions,
    websites and photo choices are from Wikidata; photos are from Wikimedia Commons. We never
    wrote an opening time or an event date ourselves. A listing with no confirmed position in
    open data is left out (Rome: 9 places to eat and 17 stays; London: 1 thing to do, 4 places
    to eat, 7 stays). Many listings have no photo yet and show "Photo to come" (most places to
    eat, and every Rome stay).
- **Our own map.** One map system for the whole site, in `src/components/map`. Each map starts as
  the drawn sketch (which is all there is without JavaScript) and becomes a live map when you tap
  "Explore the map" (full lists in map view load it straight away; listing pages load it when it
  scrolls into view). The live map is MapLibre with our own style in the Field Guide colors, our
  own numbered and category pins, and clustering on the full lists. Street tiles are OpenStreetMap
  data served by OpenFreeMap (no key, no sign-up) and can be swapped with two env vars. It is on
  the city Overview ("Rome at a glance": the neighborhoods and the sights not to miss), on the
  Things to do, Events, Stay and Food tabs with pins numbered to match the lists, on full lists,
  and on every listing page. All of it reads one set of geodata kept beside the listings:
  positions, rough neighborhood outlines drawn by us, airports and stations, the guides' day
  plans and our walks. The same data is served as GeoJSON at `/api/geo/<city>/<layer>`.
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
- **Photos.** 199 freely licensed photographs from Wikimedia Commons (65 chosen for the guides,
  134 more on listing pages, each the picture Wikidata holds for that place and looked at by us
  before it went in), loaded from Wikimedia's image server, credited beside each one and listed
  at `/credits` with the data and map credits. Where we have no licensed picture the page shows
  a dashed "Photo to come" square (the Curry dish on London Food, and about 210 listings).
- **Not shown any more:** the key-facts strip with the overall rating and rank badge, the currency
  and home-airport switchers (prices show the local amount with an approximate dollar figure;
  flight times are listed for US airports), star and dot score tables, and every ease score.
- **Content engine** (`engine/`), a CLI that drafts a guide with several models. Not yet run for
  real content.
- **Responsive and accessible.** Checked at 320 and 375 px with no sideways scrolling on any
  sitemap URL (all 515) or on filtered lists and search. Body text is 16px or larger, anything
  tappable is at least 44px, and the axe scan (WCAG 2.2 A and AA) is clean on the guides, the
  full lists and a sample of listing pages. Map pins and the pin card work from the keyboard.
- **SEO basics.** Metadata, breadcrumbs, JSON-LD and the existing `sitemap.xml` entries are
  unchanged by the redesign and by the listings. The sitemap also lists the eight full lists and
  every listing. A full list's canonical is its own tidy address; only the plain list and
  single-filter lists are indexable, and search results are not.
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
  is statically generated (`generateStaticParams`), including every listing page. The dynamic
  routes are `/api/chat`, the full lists and city search (their filters are in the address), and
  `/api/listings/count` (the number on the phone's "Show N results" button).
- **Listings and map data sit behind a repository** (`repo()` in `src/lib/listings/repository.ts`):
  `listings.list` (filters, sort, pages and facet counts), `get`, `near`, `counts`, `keys`, and
  `map.areas`, `points`, `routes`, `nearestPoint`. Every call is async. Pages never import the
  data files. Today the repository reads the build's own data (`memory.ts`); to move to Postgres,
  write a second implementation of the two interfaces and return it from `repo()`. The schema
  for it is in `supabase/migrations/` (PostGIS columns, read-only row level security) and
  `supabase/seed.sql` loads today's data. **No database is provisioned or connected.**
- **Full lists and search are served by `src/app/listings/[...slug]`** but live under `/guides`
  for people: `next.config.ts` rewrites `/guides/.../all` and `/guides/.../search` to it, and
  redirects anyone who lands on `/listings/...` back. They are apart from the guide route because
  a statically generated route cannot read the query string.
- **Maps** are MapLibre GL JS (`maplibre-gl`) with `supercluster`, loaded only when a live map is
  asked for. The style is ours (`src/components/map/style.ts`, built from the CSS tokens). The
  tile source is set in `src/lib/mapConfig.ts`.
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
    listings/[...slug]/     Full lists and city search (reached as /guides/.../all and /guides/.../search)
    api/chat/route.ts       Planner chat (streams text from the gateway)
    api/listings/count/     How many listings match a set of filters
    api/geo/[city]/[layer]/ The map layer as GeoJSON: listings, areas, points, routes (static)
    signup/page.tsx         Placeholder sign-up screen
    sitemap.ts, robots.ts   SEO (robots blocks everything for now)
    layout.tsx, globals.css Shell, fonts, theme tokens
  components/
    kit.tsx                 The design's small parts: type classes, Sheet, Part, Rows, Facts, Stamp, Note, Print
    Chrome.tsx              Sample banner, header, footer, breadcrumbs, the tab row
    chapters.tsx            The body of each guide tab
    SketchMap.tsx, Pic.tsx  Sketch maps; photographs with their credit
    map/                    The one map: CityMap (server), MapFrame (sketch first), LiveMap (MapLibre), style
    listings/               Full list, listing page, search page, filters, result rows
    styles.ts               Shared class strings (usable from client components)
    Chat.tsx, AskUs.tsx     The chat invitation, the chat dialog and the sign-up gate
    usePlannerChat.ts       Chat state (messages, free-conversation limit, streaming)
    SignupForm.tsx, ComparePicker.tsx, TabScroller.tsx, RichText.tsx
  content/
    destinations/hubs.ts    World regions, countries, short "coming soon" cities
    destinations/rome.ts    Full sample guide
    destinations/london.ts  Full sample guide
    places.ts               Place records (sights, food, tours ...) linked by destination slug
    listings/<city>/*.ts    Listings as we wrote them: name, kind, area, our words, price level, good for (SAMPLE)
    listings/open-data.json Facts found in open data for each listing (generated; do not edit by hand)
    geo/                    City settings, neighborhood areas and outlines, walks, stations.json (generated)
  lib/
    types.ts                THE SCHEMA: Destination, Place, reviews, tabs, traveler types
    content.ts              Registry: getDestination, ancestry, guidePath, placesFor, isFullGuide
    shown.ts                The records as pages show them (rewords sample lines that call a place easy)
    editorial.ts            Sentences and lists built from a record, for the guide pages
    compareStory.ts         A comparison written as questions and answers
    listings/               Listing types, taxonomy, the repository, filters in the address, opening hours, JSON-LD
    mapConfig.ts            Where map tiles come from, and who to credit
    photos.ts               The photo library: Wikimedia Commons files, captions, authors, licenses
    maps.ts, pins.ts        Sketch-map outlines (Natural Earth, OpenStreetMap rivers) and pins
    rankings.ts             Ranking pages and rank badges
    ratings.ts              Blends expert and traveler scores
    compare.ts              Pair URLs and lookups for comparisons
    geo.ts                  Home airports, flight and drive time estimates
    currency.ts             SAMPLE exchange rates and money formatting
    chatModels.ts           Chat model options and default
    site.ts                 SITE_URL, SITE_NAME
scripts/listings/           check-seed (validates a seed file), enrich (looks each listing up in open data),
                            overrides (hand corrections to matches), seed-sql (writes supabase/seed.sql)
supabase/                   Postgres and PostGIS migration and seed for listings and the map. Not provisioned.
```

### How a destination becomes pages

1. Add a `Destination` record (and its `Place` records) under `src/content`.
2. Register it in `src/lib/content.ts` (`destinations` array).
3. `parent` sets the URL path and breadcrumbs. `alsoIn` adds it to other groups.
4. `isFullGuide(d)` is true when it has `ease`, `months` and `budget`; full guides get all tabs,
   others render as short pages.
5. Rankings, comparisons and the sitemap pick it up automatically.

### How a place becomes a listing

1. Write it in `src/content/listings/<city>/<category>.ts`: slug, name, kind, area, a short and a
   long description, good-to-know notes, price level, "good for" tags, and how to find it in open
   data (a Wikipedia title, a name, or an anchor for events). No address, hours or position.
   `npm run listings:check -- <file>` validates the file.
2. `npm run listings:enrich` looks every listing up in Wikidata and OpenStreetMap (one request at a
   time, with an honest User-Agent, cached under `/tmp/listings-cache`) and writes
   `src/content/listings/open-data.json` and `src/content/geo/stations.json`. Read its report:
   wrong matches are corrected in `scripts/listings/overrides.ts`, never by editing the JSON. A
   listing it cannot place is left out of the site.
3. Look at every new photo before you commit it (a place's Wikidata picture is sometimes a
   plaque, a map or the wrong building). Drop bad ones with `noPhoto` in the overrides.
4. `npm run listings:sql` rewrites `supabase/seed.sql`.
5. To add a city: add it to `src/content/geo/cities.ts`, give it areas and outlines in
   `src/content/geo/`, a sketch in `src/lib/maps.ts`, and seed files. The pages, the sitemap and
   the map pick it up.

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
npm run listings:check -- src/content/listings/rome/food.ts   # validate a seed file
npm run listings:enrich                                       # look listings up in open data (slow; add --offline to reuse the cache)
npm run listings:sql                                          # rewrite supabase/seed.sql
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
| `NEXT_PUBLIC_MAP_TILES`, `NEXT_PUBLIC_MAP_GLYPHS` | optional | The map's vector tile source (a TileJSON address in the OpenMapTiles layout) and its fonts. Default: OpenFreeMap's public server. Update `MAP_CREDITS` in `src/lib/mapConfig.ts` when you switch. |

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
- **Listings.**
  - Facts come from open data with attribution: OpenStreetMap (ODbL), Wikidata (CC0), Wikimedia
    Commons. Never scrape Tripadvisor, Expedia, Google or any site against its terms, and never
    send disguised requests. If a source says no, stop.
  - We don't write an address, an opening time, a price in money or an event date ourselves.
    Price is a level (free, low cost, mid-priced, pricey, a splurge) and is our sample judgment.
    Events are listed by the time of year they usually happen.
  - "Good to know" notes are plain and practical. No ease score, no rating.
  - One place, one listing, one category. A market that is both a sight and a place to eat goes
    where people would look for it first.
  - Pages get listings and map data from `repo()` only.
- **Maps.** Use `CityMap`. The list or the words come first and the map second; the sketch is
  the no-JavaScript version; the live map is never loaded before someone asks, except on a full
  list in map view. No Google Maps. A map counts as one of a page's two notebook devices.
- **URLs are content.** Guide tabs, rankings and compare pairs are static, readable URLs for SEO.
  Full lists are `<city>/<tab>/all`, listings are `<city>/<tab>/<slug>` and search is
  `<city>/search`. Don't change a URL shape without a redirect.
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
| 2026-12-06 | Mike approved the Field Guide site. |
| 2026-12-06 | Browse: in Mike's words, "For things to do, each thing should have a guide of its own. There also should be a way to click view all things to do, to see a comprehensive database. Same with events, stays, food, etc. Probably similar to how you would with TripAdvisor or Expedia or food lookup." Every listing has its own page, and each category has a full list with filters. |
| 2026-12-06 | Listing data sits behind a repository interface so it can move to Postgres later without page changes. A migration and seed are in the repo; nothing is provisioned, and no paid API is used. |
| 2026-12-06 | Listing facts come only from openly licensed sources (OpenStreetMap, Wikidata, Wikimedia Commons) with attribution. Never scrape Tripadvisor, Expedia, Google or others against their terms. Everything is labeled sample and unverified. Events are plausible yearly events with no invented dates. "Good to know" notes, never an ease score. |
| 2026-12-06 | The map: in Mike's words, "we should have our own behind-the-scenes map as well that the guides show and use." One geodata layer beside the listings and one reusable map in the Field Guide style, on MapLibre with OpenStreetMap-based tiles. No Google Maps. No sign-ups or keys. |
| 2026-12-06 | Nightlife and cafes are kinds inside Things to do and Food and drink, not lists of their own: with this much data they would be thin, and the guide has no tab for them. |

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
      pick when accounts arrive; confirm with Mike). Listings are ready for it: see "Listings and
      the map" below.

**Product**
- [ ] Topic guides (seven sections in section 4), starting with When to go and Who's traveling.
- [ ] More ranking pages (by budget, things to do within a destination).
- [ ] Accounts and real sign-up; carry the first chat over after sign-up.
- [ ] Server-side chat limits and rate limiting by IP (`TODO` in `src/app/api/chat/route.ts`).
- [ ] Chat tool use (e.g. Maps grounding) once a chat model is picked.
- [ ] Riva call to action on guide pages (Mike hasn't decided placement).
- [ ] Multi-language URLs later (structure is ready; content is English only).

**Listings and the map**
- [ ] **Mike decides: where listing data comes from at scale.** Open data gave us positions,
      addresses and opening hours for a little over half the places, but few restaurant and hotel photos, no prices
      and no reviews. The options, with licensing and cost, are in the pull request for the
      browse work. Nothing paid is in use.
- [ ] **Mike decides: who serves the map tiles at scale.** Today it is OpenFreeMap's free public
      server, which has no uptime promise. The options are in the same pull request. Switching
      is two env vars.
- [ ] An editor checks every listing: the words, the price level, the "good for" tags and the
      picks are sample judgments, and hours are as volunteers mapped them.
- [ ] Photos for the listings that have none (most places to eat, every Rome stay). Needs a
      licensed source or our own.
- [ ] The listings left out because open data had no confirmed position (the list is in section
      2). Each needs a position from a source we are allowed to use.
- [ ] Provision Postgres (Supabase is the likely pick) and write the second repository. The
      migration and seed parse with Postgres's own parser and the seed matches the migration's
      tables and columns, but neither has been run against a database (Mike: don't provision
      one yet). Run them on a branch database first.
- [ ] Neighborhood outlines are rough polygons drawn by hand. A few listings near a border sit
      in the next outline on the map (they keep the area we gave them). Replace with surveyed
      boundaries or redraw with an editor.
- [ ] Walks and day plans are straight lines between stops. Trace real paths when a routing
      source is chosen.
- [ ] Search matches words in names, kinds, areas and our descriptions. It has no typo
      tolerance or ranking beyond "our picks first". Postgres full-text search is the next step.
- [ ] `maplibre-gl` is held at 6.18.0. From 6.19 it depends on a package whose `package-lock.json`
      entries the cloud agent's commit scanner rejects (the scanner treats the value of the
      `LANGSMITH_TRACING` secret, an ordinary English word, as a secret). Update it once that
      secret is no longer scanned, or from a machine without the scanner.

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
