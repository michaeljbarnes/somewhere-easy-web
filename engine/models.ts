// Which model does each step. Every call goes through Vercel AI Gateway, so a
// model is just "provider/model" and can be swapped with an env var.
// See the live catalog: https://vercel.com/ai-gateway/models

export const MODELS = {
  /** Gathers facts and open questions before anyone writes. */
  research: process.env.ENGINE_MODEL_RESEARCH ?? "anthropic/claude-opus-5.5",
  /** Does most of the writing. */
  write: process.env.ENGINE_MODEL_WRITE ?? "google/gemini-4-neon",
  /** A different model checks the draft, so one model's blind spots get caught by another. */
  check: process.env.ENGINE_MODEL_CHECK ?? "anthropic/claude-opus-5.5",
  /** Cheap, fast model for small jobs like translation and summaries. */
  light: process.env.ENGINE_MODEL_LIGHT ?? "anthropic/claude-haiku-5.5",
} as const;

export type Step = keyof typeof MODELS;
