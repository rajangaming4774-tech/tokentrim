import { MODELS, getModel, type ModelPrice } from "@/data/models";
import {
  eligibleModels,
  getTier,
  type QualityRequirement,
  type TaskType,
  type Tier,
} from "@/data/tiers";

/**
 * Deterministic cost engine. No LLM calls here.
 *
 * Levers are applied in a fixed order, each to the cost left over by the
 * previous one, so no saving is ever counted twice:
 *
 *   1. Downgrade  – pick the cheapest model that still meets the quality bar.
 *                   Goes first because every later lever depends on which
 *                   model you end up on (caching the old model is not a
 *                   real saving if you're replacing it).
 *   2. Routing    – send the "easy" share of requests to the cheapest small
 *                   model; the rest stay on the model from step 1.
 *   3. Caching    – cache the repeated prefix, priced on the model(s) each
 *                   request actually runs on after steps 1–2.
 *   4. Deferred   – Batch API (or DeepSeek off-peak) on the share that can
 *                   wait, applied to the already-cached cost.
 *   5. Meterline  – flat 20% off whatever is left. Reported separately,
 *                   because it's a commercial deal, not an engineering change.
 */

/** Share of requests assumed easy enough for a small model. See BUILD_LOG. */
export const ROUTING_EASY_SHARE = 0.3;

/**
 * Share of cached-prefix tokens that are cache *writes* rather than reads.
 * Assumes the cache stays warm (steady traffic), so ~1 in 20 requests pays
 * to write it.
 */
export const CACHE_WRITE_SHARE = 0.05;

/** Meterline committed-capacity discount, as stated in the brief. */
export const METERLINE_DISCOUNT = 0.2;

export interface WorkloadLine {
  id: string;
  modelId: string;
  requestsPerMonth: number;
  avgInputTokens: number;
  avgOutputTokens: number;
  task: TaskType;
  quality: QualityRequirement;
  /** 0–1: share of input tokens that are a repeated prefix. */
  cachedPrefixShare: number;
  /** 0–1: share of requests that can wait up to 24 hours. */
  deferrableShare: number;
}

export type LeverId = "downgrade" | "routing" | "caching" | "deferred";

export const LEVER_ORDER: readonly LeverId[] = [
  "downgrade",
  "routing",
  "caching",
  "deferred",
];

export interface LineResult {
  lineId: string;
  currentModel: ModelPrice;
  recommendedModel: ModelPrice;
  /** Undefined when routing doesn't help on this line. */
  routedModel?: ModelPrice;
  currentMonthly: number;
  optimisedMonthly: number;
  withMeterlineMonthly: number;
  /** Saving from each lever, in LEVER_ORDER. Sums to current - optimised. */
  savingsByLever: Record<LeverId, number>;
  meterlineSaving: number;
}

/** A slice of traffic running on one model. */
interface Stream {
  model: ModelPrice;
  requests: number;
}

const PER_M = 1_000_000;

/** Plain list price: no caching, no batch. */
export function listCost(
  model: ModelPrice,
  requests: number,
  inputTokens: number,
  outputTokens: number,
): number {
  return (
    (requests * (inputTokens * model.inputPer1M + outputTokens * model.outputPer1M)) /
    PER_M
  );
}

/** Input cost with the repeated prefix cached. Falls back to list price if caching doesn't help. */
function cachedInputCost(
  model: ModelPrice,
  requests: number,
  inputTokens: number,
  prefixShare: number,
): number {
  const plain = (requests * inputTokens * model.inputPer1M) / PER_M;
  if (model.cacheReadPer1M === undefined || prefixShare <= 0) return plain;

  const prefix = requests * inputTokens * prefixShare;
  const rest = requests * inputTokens - prefix;
  const writePrice = model.cacheWritePer1M ?? model.inputPer1M;
  const cached =
    (rest * model.inputPer1M +
      prefix * CACHE_WRITE_SHARE * writePrice +
      prefix * (1 - CACHE_WRITE_SHARE) * model.cacheReadPer1M) /
    PER_M;
  return Math.min(plain, cached);
}

function streamsCost(
  streams: Stream[],
  line: WorkloadLine,
  opts: { caching: boolean; deferred: boolean },
): number {
  let total = 0;
  for (const { model, requests } of streams) {
    const input = opts.caching
      ? cachedInputCost(model, requests, line.avgInputTokens, line.cachedPrefixShare)
      : (requests * line.avgInputTokens * model.inputPer1M) / PER_M;
    const output = (requests * line.avgOutputTokens * model.outputPer1M) / PER_M;
    let cost = input + output;
    if (opts.deferred && model.deferredDiscount) {
      cost -= cost * line.deferrableShare * model.deferredDiscount;
    }
    total += cost;
  }
  return total;
}

function cheapestFor(models: ModelPrice[], line: WorkloadLine): ModelPrice {
  return models.reduce((best, m) =>
    listCost(m, 1, line.avgInputTokens, line.avgOutputTokens) <
    listCost(best, 1, line.avgInputTokens, line.avgOutputTokens)
      ? m
      : best,
  );
}

export function analyseLine(line: WorkloadLine): LineResult {
  const current = getModel(line.modelId);
  if (!current) throw new Error(`Unknown model: ${line.modelId}`);

  const n = line.requestsPerMonth;
  const off = { caching: false, deferred: false };

  // 0. Today's bill.
  const currentMonthly = streamsCost([{ model: current, requests: n }], line, off);

  // 1. Downgrade. Keep the current model if nothing eligible is cheaper.
  const candidates = [current, ...eligibleModels(line.task, line.quality)];
  const recommended = cheapestFor(candidates, line);
  let streams: Stream[] = [{ model: recommended, requests: n }];
  const afterDowngrade = streamsCost(streams, line, off);

  // 2. Routing. Only if a small model is cheaper than where we already are.
  const smallModels = MODELS.filter((m) => getTier(m, line.task) === 3);
  const router = smallModels.length ? cheapestFor(smallModels, line) : undefined;
  let routedModel: ModelPrice | undefined;
  if (
    router &&
    router.id !== recommended.id &&
    listCost(router, 1, line.avgInputTokens, line.avgOutputTokens) <
      listCost(recommended, 1, line.avgInputTokens, line.avgOutputTokens)
  ) {
    const easy = n * ROUTING_EASY_SHARE;
    streams = [
      { model: recommended, requests: n - easy },
      { model: router, requests: easy },
    ];
    routedModel = router;
  }
  const afterRouting = streamsCost(streams, line, off);

  // 3. Caching, on the models the traffic now runs on.
  const afterCaching = streamsCost(streams, line, { caching: true, deferred: false });

  // 4. Deferred (batch / off-peak), on the cached cost.
  const afterDeferred = streamsCost(streams, line, { caching: true, deferred: true });

  // 5. Meterline, on what's left.
  const meterlineSaving = afterDeferred * METERLINE_DISCOUNT;

  return {
    lineId: line.id,
    currentModel: current,
    recommendedModel: recommended,
    routedModel,
    currentMonthly,
    optimisedMonthly: afterDeferred,
    withMeterlineMonthly: afterDeferred - meterlineSaving,
    savingsByLever: {
      downgrade: currentMonthly - afterDowngrade,
      routing: afterDowngrade - afterRouting,
      caching: afterRouting - afterCaching,
      deferred: afterCaching - afterDeferred,
    },
    meterlineSaving,
  };
}

export interface WorkloadResult {
  lines: LineResult[];
  currentMonthly: number;
  optimisedMonthly: number;
  withMeterlineMonthly: number;
  annualSavings: number;
  savingsByLever: Record<LeverId, number>;
}

export function analyseWorkload(lines: WorkloadLine[]): WorkloadResult {
  const results = lines.map(analyseLine);
  const sum = (f: (r: LineResult) => number) =>
    results.reduce((s, r) => s + f(r), 0);
  const currentMonthly = sum((r) => r.currentMonthly);
  const optimisedMonthly = sum((r) => r.optimisedMonthly);
  return {
    lines: results,
    currentMonthly,
    optimisedMonthly,
    withMeterlineMonthly: sum((r) => r.withMeterlineMonthly),
    annualSavings: (currentMonthly - optimisedMonthly) * 12,
    savingsByLever: {
      downgrade: sum((r) => r.savingsByLever.downgrade),
      routing: sum((r) => r.savingsByLever.routing),
      caching: sum((r) => r.savingsByLever.caching),
      deferred: sum((r) => r.savingsByLever.deferred),
    },
  };
}

export interface ModelOption {
  model: ModelPrice;
  tier: Tier;
  /** Monthly cost on this model with caching and deferred applied, no routing. */
  monthly: number;
}

/** Cheapest three eligible models for a line, each with caching + batch applied. */
export function topOptions(line: WorkloadLine, count = 3): ModelOption[] {
  return eligibleModels(line.task, line.quality)
    .map((model) => ({
      model,
      tier: getTier(model, line.task),
      monthly: streamsCost(
        [{ model, requests: line.requestsPerMonth }],
        line,
        { caching: true, deferred: true },
      ),
    }))
    .sort((a, b) => a.monthly - b.monthly)
    .slice(0, count);
}
