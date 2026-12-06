import { streamText } from "ai";
import { getDestination, placesFor } from "@/lib/content";
import type { Destination, Scores } from "@/lib/types";

import { CHAT_MODELS, DEFAULT_CHAT_MODEL, type ChatModelKey } from "@/lib/chatModels";

// Chat runs through Vercel AI Gateway, so a model is just a string.
// While we compare models the browser picks one of CHAT_MODELS; CHAT_MODEL overrides the default.
function pickModel(key: unknown): string {
  if (typeof key === "string" && key in CHAT_MODELS) return CHAT_MODELS[key as ChatModelKey].id;
  return process.env.CHAT_MODEL ?? CHAT_MODELS[DEFAULT_CHAT_MODEL].id;
}

const SYSTEM = `You are the Somewhere Easy trip planner. Write as a calm planner: speak to the traveler as "you", lead with the practical answer, keep it short and reassuring, and never oversell. Use the guide data below as your main source. If something depends on dates, prices or rules that change, say so and suggest checking. Don't invent specific prices or opening hours that aren't in the guide.`;

type Msg = { role: "user" | "assistant"; content: string };

function withoutEaseScore<T extends { scores: Scores }>(review: T): T {
  const scores = { ...review.scores };
  delete scores.ease;
  return { ...review, scores };
}

/**
 * The guide record the model reads. "Somewhere Easy" means the planning is
 * easy, not the place, so no ease score goes to the model: the practical notes
 * that sat beside each score are kept as plain notes, and the scores are dropped.
 */
function guideData(d: Destination) {
  const { ease, expertReviews, travelerReviews, ...rest } = d;
  return {
    ...rest,
    ...(ease && {
      goodToKnow: {
        arrival: ease.arrival[1],
        gettingAround: ease.gettingAround[1],
        language: ease.language[1],
        safety: ease.safety[1],
        accessibility: ease.accessibility[1],
        planning: ease.planning[1],
      },
    }),
    ...(expertReviews && { expertReviews: expertReviews.map(withoutEaseScore) }),
    ...(travelerReviews && { travelerReviews: travelerReviews.map(withoutEaseScore) }),
    places: placesFor(d.slug),
  };
}

export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as { destination?: string; messages?: Msg[]; model?: string } | null;
  const d = body?.destination ? getDestination(body.destination) : undefined;
  const messages = (body?.messages ?? [])
    .filter((m) => (m.role === "user" || m.role === "assistant") && typeof m.content === "string")
    .slice(-20)
    .map((m) => ({ role: m.role, content: m.content.slice(0, 2000) }));

  if (!d || messages.length === 0) {
    return new Response("Missing destination or message.", { status: 400 });
  }
  // TODO before launch: rate limit by IP and enforce the free-chat limit server side once accounts exist.
  if (!process.env.AI_GATEWAY_API_KEY && !process.env.VERCEL_OIDC_TOKEN) {
    return new Response(
      "The chat isn't connected yet in this preview. Add AI_GATEWAY_API_KEY to turn it on.",
      { headers: { "content-type": "text/plain; charset=utf-8" } },
    );
  }

  const guide = JSON.stringify(guideData(d));
  const result = streamText({
    model: pickModel(body?.model),
    system: `${SYSTEM}\n\nGuide data for ${d.name}:\n${guide}`,
    messages,
    maxOutputTokens: 1200,
  });
  return result.toTextStreamResponse();
}
