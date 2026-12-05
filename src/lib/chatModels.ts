// Models the planner chat can use while we compare them. Keys are what the
// browser sends; the server only accepts these.
export const CHAT_MODELS = {
  neon: { label: "Gemini 4 Neon", id: "google/gemini-4-neon" },
  sol: { label: "GPT 6.2 Sol", id: "openai/gpt-6.2-sol" },
} as const;

export type ChatModelKey = keyof typeof CHAT_MODELS;
export const DEFAULT_CHAT_MODEL: ChatModelKey = "neon";
