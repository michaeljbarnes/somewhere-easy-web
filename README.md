# Somewhere Easy guides

The guide website: destination guides with ten tab pages each, ranking pages, reviews and a
"Chat about this" planner. Content is typed records in `src/content` for now.

**Everything in `src/content` is sample content.** Prices, reviews and expert names are placeholders
until the fact check and Riva advisor review.

## Run it

```bash
npm install
npm run dev         # http://localhost:3000
npm run build
```

The planner chat uses `google/gemini-4-neon` by default; set `CHAT_MODEL` to try another gateway model.

Copy `.env.example` to `.env.local` and set `AI_GATEWAY_API_KEY` to turn on the chat and the engine.
On Vercel, AI Gateway authenticates on its own (OIDC), so no key is needed there.

## Map

- `AGENTS.md`: rules for AI coding agents; `docs/HANDOFF.md`: full handoff context
- `src/lib/types.ts`: the guide record schema
- `src/content/`: destinations (world region, country, region, city) and places
- `src/app/guides/[...slug]`: guide pages, e.g. `/guides/europe/italy/rome/when-to-go`
- `src/app/best/[slug]`: ranking pages, e.g. `/best/places-to-visit-in-italy`
- `src/app/api/chat`: the planner chat (first conversation free, then sign up)
- `engine/`: the content engine

## Content engine

Each step runs on its own model through Vercel AI Gateway:

| Step | Default model | Env var to change it |
|---|---|---|
| Research | `anthropic/claude-opus-5.5` | `ENGINE_MODEL_RESEARCH` |
| Write | `google/gemini-4-neon` | `ENGINE_MODEL_WRITE` |
| Check | `anthropic/claude-opus-5.5` | `ENGINE_MODEL_CHECK` |
| Light jobs (translation) | `anthropic/claude-haiku-5.5` | `ENGINE_MODEL_LIGHT` |

```bash
npm run engine -- "Lisbon" --market "the United States" [--facts facts.json]
```

It writes `engine/output/<slug>.json` for an editor. Nothing publishes automatically. Data feeds
(weather, advisories, flights, prices) fill the numbers; the models write the words.

## Before launch

- Replace sample content; flip `robots.ts` and the layout `robots` setting to allow indexing
- Live currency rates (`src/lib/currency.ts`) and a licensed climate source
- Accounts, server-side chat limits and rate limiting
