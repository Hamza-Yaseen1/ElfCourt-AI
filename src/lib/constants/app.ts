export const APP_CONFIG = {
  name: "ElfCourt AI",
  tagline: "Three elves debate. Santa decides.",
  description:
    "A festive AI gift finder that turns a few details into one thoughtful verdict.",
  maxInterests: 8,
  maxNotesLength: 500,
  requestTimeoutMs: 25_000,
} as const;

export const GROQ_CONFIG = {
  defaultModel: "openai/gpt-oss-20b",
  promptVersion: "1.1.0",
} as const;
