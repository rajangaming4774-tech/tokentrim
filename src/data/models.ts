/**
 * Model price list. Every number here must match PRICING_SOURCES.md.
 * Prices are USD per 1M tokens, standard (non-priority) tier, global region,
 * short-context rates. Checked 2026-12-16.
 */

export type ProviderId =
  | "openai"
  | "anthropic"
  | "google"
  | "mistral"
  | "deepseek"
  | "together";

export type SizeClass = "flagship" | "mid" | "small";

export interface ModelPrice {
  id: string;
  provider: ProviderId;
  name: string;
  sizeClass: SizeClass;
  /** USD per 1M input tokens */
  inputPer1M: number;
  /** USD per 1M output tokens */
  outputPer1M: number;
  /** USD per 1M cached input tokens (cache hit). Undefined = no caching discount. */
  cacheReadPer1M?: number;
  /** USD per 1M tokens to write the cache. Undefined = no write surcharge. */
  cacheWritePer1M?: number;
  /**
   * Fraction off list price for traffic that can wait (Batch API, or
   * DeepSeek off-peak hours). 0.5 = 50% off. Undefined = no such lever.
   */
  deferredDiscount?: number;
  /** How the deferred discount is obtained, shown to the user. */
  deferredMechanism?: "batch-api" | "off-peak";
  openWeight: boolean;
  sourceUrl: string;
  checkedOn: string;
  note?: string;
}

const CHECKED = "2026-12-16";

const SRC = {
  openai: "https://developers.openai.com/api/docs/pricing",
  anthropic: "https://platform.claude.com/docs/en/about-claude/pricing",
  google: "https://ai.google.dev/gemini-api/docs/pricing",
  mistral: "https://docs.mistral.ai/inference/pricing",
  mistralBatch: "https://mistral.ai/pricing",
  deepseek: "https://api-docs.deepseek.com/quick_start/pricing",
  together: "https://www.together.ai/pricing",
} as const;

export const MODELS: readonly ModelPrice[] = [
  // ---------------- OpenAI ----------------
  {
    id: "gpt-6.3-astra",
    provider: "openai",
    name: "GPT-6.3 Astra",
    sizeClass: "flagship",
    inputPer1M: 8,
    outputPer1M: 40,
    cacheReadPer1M: 0.4,
    cacheWritePer1M: 10,
    deferredDiscount: 0.5,
    deferredMechanism: "batch-api",
    openWeight: false,
    sourceUrl: SRC.openai,
    checkedOn: CHECKED,
  },
  {
    id: "gpt-6.2-sol",
    provider: "openai",
    name: "GPT-6.2 Sol",
    sizeClass: "mid",
    inputPer1M: 2,
    outputPer1M: 10,
    cacheReadPer1M: 0.1,
    cacheWritePer1M: 2.5,
    deferredDiscount: 0.5,
    deferredMechanism: "batch-api",
    openWeight: false,
    sourceUrl: SRC.openai,
    checkedOn: CHECKED,
  },
  {
    id: "gpt-6.1-terra",
    provider: "openai",
    name: "GPT-6.1 Terra",
    sizeClass: "mid",
    inputPer1M: 1,
    outputPer1M: 5,
    cacheReadPer1M: 0.05,
    cacheWritePer1M: 1.25,
    deferredDiscount: 0.5,
    deferredMechanism: "batch-api",
    openWeight: false,
    sourceUrl: SRC.openai,
    checkedOn: CHECKED,
  },
  {
    id: "gpt-6-luna",
    provider: "openai",
    name: "GPT-6 Luna",
    sizeClass: "small",
    inputPer1M: 0.1,
    outputPer1M: 0.5,
    cacheReadPer1M: 0.01,
    cacheWritePer1M: 0.125,
    deferredDiscount: 0.5,
    deferredMechanism: "batch-api",
    openWeight: false,
    sourceUrl: SRC.openai,
    checkedOn: CHECKED,
  },

  // ---------------- Anthropic ----------------
  {
    id: "claude-fable-5-2",
    provider: "anthropic",
    name: "Claude Fable 5.2",
    sizeClass: "flagship",
    inputPer1M: 8,
    outputPer1M: 40,
    cacheReadPer1M: 0.2,
    cacheWritePer1M: 10,
    deferredDiscount: 0.5,
    deferredMechanism: "batch-api",
    openWeight: false,
    sourceUrl: SRC.anthropic,
    checkedOn: CHECKED,
  },
  {
    id: "claude-opus-5-5",
    provider: "anthropic",
    name: "Claude Opus 5.5",
    sizeClass: "flagship",
    inputPer1M: 4,
    outputPer1M: 20,
    cacheReadPer1M: 0.2,
    cacheWritePer1M: 5,
    deferredDiscount: 0.5,
    deferredMechanism: "batch-api",
    openWeight: false,
    sourceUrl: SRC.anthropic,
    checkedOn: CHECKED,
  },
  {
    id: "claude-sonnet-5-5",
    provider: "anthropic",
    name: "Claude Sonnet 5.5",
    sizeClass: "mid",
    inputPer1M: 2,
    outputPer1M: 10,
    cacheReadPer1M: 0.1,
    cacheWritePer1M: 2.5,
    deferredDiscount: 0.5,
    deferredMechanism: "batch-api",
    openWeight: false,
    sourceUrl: SRC.anthropic,
    checkedOn: CHECKED,
  },
  {
    id: "claude-haiku-5-5",
    provider: "anthropic",
    name: "Claude Haiku 5.5",
    sizeClass: "small",
    inputPer1M: 0.1,
    outputPer1M: 0.5,
    cacheReadPer1M: 0.01,
    cacheWritePer1M: 0.125,
    deferredDiscount: 0.5,
    deferredMechanism: "batch-api",
    openWeight: false,
    sourceUrl: SRC.anthropic,
    checkedOn: CHECKED,
    note: "Prompts over 100k tokens are billed at $0.50 / $2.50.",
  },

  // ---------------- Google Gemini ----------------
  {
    id: "gemini-4-carbon",
    provider: "google",
    name: "Gemini 4 Carbon",
    sizeClass: "flagship",
    inputPer1M: 4,
    outputPer1M: 20,
    cacheReadPer1M: 0.2,
    deferredDiscount: 0.5,
    deferredMechanism: "batch-api",
    openWeight: false,
    sourceUrl: SRC.google,
    checkedOn: CHECKED,
    note: "Implicit caching only. Cache writes cost 1.25x input from 2027-01-12.",
  },
  {
    id: "gemini-4-neon",
    provider: "google",
    name: "Gemini 4 Neon",
    sizeClass: "flagship",
    inputPer1M: 3,
    outputPer1M: 15,
    cacheReadPer1M: 0.15,
    deferredDiscount: 0.5,
    deferredMechanism: "batch-api",
    openWeight: false,
    sourceUrl: SRC.google,
    checkedOn: CHECKED,
  },
  {
    id: "gemini-4-hydrogen",
    provider: "google",
    name: "Gemini 4 Hydrogen",
    sizeClass: "mid",
    inputPer1M: 1.5,
    outputPer1M: 7.5,
    cacheReadPer1M: 0.075,
    deferredDiscount: 0.5,
    deferredMechanism: "batch-api",
    openWeight: false,
    sourceUrl: SRC.google,
    checkedOn: CHECKED,
  },
  {
    id: "gemini-3.8-flash",
    provider: "google",
    name: "Gemini 3.8 Flash",
    sizeClass: "mid",
    inputPer1M: 0.75,
    outputPer1M: 3.75,
    cacheReadPer1M: 0.075,
    deferredDiscount: 0.5,
    deferredMechanism: "batch-api",
    openWeight: false,
    sourceUrl: SRC.google,
    checkedOn: CHECKED,
    note: "Promotional price until 2026-12-31; $1.50 / $7.50 from 2027-01-01.",
  },
  {
    id: "gemini-3.1-flash-lite",
    provider: "google",
    name: "Gemini 3.1 Flash-Lite",
    sizeClass: "small",
    inputPer1M: 0.25,
    outputPer1M: 1.5,
    cacheReadPer1M: 0.025,
    deferredDiscount: 0.5,
    deferredMechanism: "batch-api",
    openWeight: false,
    sourceUrl: SRC.google,
    checkedOn: CHECKED,
    note: "Cache storage also costs $1.00 per 1M tokens per hour.",
  },

  // ---------------- Mistral ----------------
  {
    id: "mistral-large-4",
    provider: "mistral",
    name: "Mistral Large 4",
    sizeClass: "flagship",
    inputPer1M: 0.7,
    outputPer1M: 2.1,
    cacheReadPer1M: 0.07,
    deferredDiscount: 0.5,
    deferredMechanism: "batch-api",
    openWeight: false,
    sourceUrl: SRC.mistral,
    checkedOn: CHECKED,
    note: "Batch discount (50%) stated on mistral.ai/pricing.",
  },
  {
    id: "mistral-small-4",
    provider: "mistral",
    name: "Mistral Small 4",
    sizeClass: "mid",
    inputPer1M: 0.15,
    outputPer1M: 0.6,
    deferredDiscount: 0.5,
    deferredMechanism: "batch-api",
    openWeight: false,
    sourceUrl: SRC.mistral,
    checkedOn: CHECKED,
  },
  {
    id: "ministral-3-3b",
    provider: "mistral",
    name: "Ministral 3 (3B)",
    sizeClass: "small",
    inputPer1M: 0.1,
    outputPer1M: 0.1,
    deferredDiscount: 0.5,
    deferredMechanism: "batch-api",
    openWeight: false,
    sourceUrl: SRC.mistral,
    checkedOn: CHECKED,
  },

  // ---------------- DeepSeek ----------------
  {
    id: "deepseek-v4-pro",
    provider: "deepseek",
    name: "DeepSeek V4 Pro",
    sizeClass: "flagship",
    inputPer1M: 1.32,
    outputPer1M: 3.96,
    cacheReadPer1M: 0.044,
    deferredDiscount: 0.5,
    deferredMechanism: "off-peak",
    openWeight: true,
    sourceUrl: SRC.deepseek,
    checkedOn: CHECKED,
    note: "Peak-hour price. Off-peak is half price; DeepSeek has no separate small model.",
  },
  {
    id: "deepseek-flash",
    provider: "deepseek",
    name: "DeepSeek V4.1 Flash",
    sizeClass: "small",
    inputPer1M: 0.3,
    outputPer1M: 1.2,
    cacheReadPer1M: 0.006,
    deferredDiscount: 0.5,
    deferredMechanism: "off-peak",
    openWeight: true,
    sourceUrl: SRC.deepseek,
    checkedOn: CHECKED,
    note: "Peak-hour price. Off-peak is half price.",
  },

  // ---------------- Together AI (open-weight, hosted) ----------------
  {
    id: "together-muse-spark-open",
    provider: "together",
    name: "Muse Spark Open 816B (Together)",
    sizeClass: "flagship",
    inputPer1M: 1.25,
    outputPer1M: 4.25,
    cacheReadPer1M: 0.15,
    openWeight: true,
    sourceUrl: SRC.together,
    checkedOn: CHECKED,
    note: "Together batch discount not yet verified; batch lever disabled.",
  },
  {
    id: "together-muse-glimmer-30b",
    provider: "together",
    name: "Muse Glimmer 30B (Together)",
    sizeClass: "mid",
    inputPer1M: 0.35,
    outputPer1M: 1.5,
    cacheReadPer1M: 0.04,
    openWeight: true,
    sourceUrl: SRC.together,
    checkedOn: CHECKED,
  },
  {
    id: "together-qwen3.5-9b",
    provider: "together",
    name: "Qwen3.5 9B (Together)",
    sizeClass: "small",
    inputPer1M: 0.17,
    outputPer1M: 0.25,
    openWeight: true,
    sourceUrl: SRC.together,
    checkedOn: CHECKED,
  },
];

export function getModel(id: string): ModelPrice | undefined {
  return MODELS.find((m) => m.id === id);
}
