import { MODELS, type ModelPrice } from "./models";

/**
 * Quality tiers per task type. 1 = frontier, 2 = strong, 3 = basic.
 *
 * PROVISIONAL: every model starts from its provider's own size class
 * (flagship → 1, mid → 2, small → 3). MODEL_TIERS.md tracks the public
 * benchmark or provider doc that confirms or moves each placement; until a
 * placement has a source, it stays on the size-class default.
 */

export type TaskType =
  | "chat"
  | "classification"
  | "summarisation"
  | "code"
  | "rag"
  | "agentic";

export const TASK_TYPES: readonly TaskType[] = [
  "chat",
  "classification",
  "summarisation",
  "code",
  "rag",
  "agentic",
];

export type Tier = 1 | 2 | 3;

export type QualityRequirement = "frontier" | "good-enough" | "cheapest";

const SIZE_CLASS_TIER: Record<ModelPrice["sizeClass"], Tier> = {
  flagship: 1,
  mid: 2,
  small: 3,
};

/**
 * Placements that differ from the size-class default, keyed by task type.
 * Each one must have a source row in MODEL_TIERS.md.
 */
const OVERRIDES: Partial<Record<TaskType, Record<string, Tier>>> = {};

export function getTier(model: ModelPrice, task: TaskType): Tier {
  return OVERRIDES[task]?.[model.id] ?? SIZE_CLASS_TIER[model.sizeClass];
}

/** Worst tier a user with this requirement will accept. */
export function maxAcceptableTier(req: QualityRequirement): Tier {
  if (req === "frontier") return 1;
  if (req === "good-enough") return 2;
  return 3;
}

export function meetsRequirement(
  model: ModelPrice,
  task: TaskType,
  req: QualityRequirement,
): boolean {
  return getTier(model, task) <= maxAcceptableTier(req);
}

export function eligibleModels(
  task: TaskType,
  req: QualityRequirement,
): ModelPrice[] {
  return MODELS.filter((m) => meetsRequirement(m, task, req));
}
