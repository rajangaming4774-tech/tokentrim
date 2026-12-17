import { describe, expect, it } from "vitest";
import { getModel } from "@/data/models";
import {
  analyseLine,
  analyseWorkload,
  listCost,
  topOptions,
  ROUTING_EASY_SHARE,
  type WorkloadLine,
} from "./costEngine";

const base: WorkloadLine = {
  id: "line-1",
  modelId: "gpt-6.3-astra",
  requestsPerMonth: 100_000,
  avgInputTokens: 1_000,
  avgOutputTokens: 200,
  task: "classification",
  quality: "cheapest",
  cachedPrefixShare: 0,
  deferrableShare: 0,
};

const line = (over: Partial<WorkloadLine>): WorkloadLine => ({ ...base, ...over });

describe("cost engine", () => {
  it("prices the current workload from published per-token prices", () => {
    // 100k requests × (1,000 × $8 + 200 × $40) / 1M = $1,600
    const r = analyseLine(line({ quality: "frontier" }));
    expect(r.currentMonthly).toBeCloseTo(1600, 6);
  });

  it("never counts a saving twice: lever savings add up exactly to the total", () => {
    const r = analyseLine(
      line({ quality: "good-enough", cachedPrefixShare: 0.6, deferrableShare: 0.4 }),
    );
    const leverSum = Object.values(r.savingsByLever).reduce((a, b) => a + b, 0);
    expect(leverSum).toBeCloseTo(r.currentMonthly - r.optimisedMonthly, 9);
    for (const s of Object.values(r.savingsByLever)) expect(s).toBeGreaterThanOrEqual(0);
  });

  it("prices caching on the recommended model, not the one being replaced", () => {
    const r = analyseLine(line({ quality: "good-enough", cachedPrefixShare: 0.8 }));
    expect(r.recommendedModel.id).not.toBe("gpt-6.3-astra");
    // Caching $8/M astra input would save far more than caching a cheap model.
    // If the engine double-counted, caching savings would be in the hundreds.
    const astra = getModel("gpt-6.3-astra")!;
    const astraInput = listCost(astra, 100_000, 1_000, 0);
    expect(r.savingsByLever.caching).toBeLessThan(astraInput * 0.1);
  });

  it("only downgrades to models that meet the quality requirement", () => {
    const frontier = analyseLine(line({ quality: "frontier" }));
    expect(frontier.recommendedModel.sizeClass).toBe("flagship");
    const cheapest = analyseLine(line({ quality: "cheapest" }));
    expect(cheapest.recommendedModel.sizeClass).toBe("small");
  });

  it("keeps the current model when nothing eligible is cheaper", () => {
    const r = analyseLine(line({ modelId: "ministral-3-3b", quality: "cheapest" }));
    expect(r.recommendedModel.id).toBe("ministral-3-3b");
    expect(r.savingsByLever.downgrade).toBe(0);
  });

  it("routes the assumed easy share to a cheaper small model", () => {
    const r = analyseLine(line({ quality: "frontier" }));
    expect(r.routedModel?.sizeClass).toBe("small");
    const rec = r.recommendedModel;
    const router = r.routedModel!;
    const easy = 100_000 * ROUTING_EASY_SHARE;
    const expected =
      listCost(rec, 100_000, 1_000, 200) -
      listCost(rec, 100_000 - easy, 1_000, 200) -
      listCost(router, easy, 1_000, 200);
    expect(r.savingsByLever.routing).toBeCloseTo(expected, 6);
  });

  it("applies the batch discount only to traffic that can wait", () => {
    const none = analyseLine(line({ quality: "frontier", deferrableShare: 0 }));
    const half = analyseLine(line({ quality: "frontier", deferrableShare: 0.5 }));
    expect(none.savingsByLever.deferred).toBe(0);
    // 50% batch discount on 50% of traffic = 25% off the post-caching cost.
    const postCaching = half.optimisedMonthly + half.savingsByLever.deferred;
    expect(half.savingsByLever.deferred).toBeCloseTo(postCaching * 0.25, 6);
  });

  it("gives no batch saving on models without a verified batch discount", () => {
    const together = (share: number) =>
      topOptions(line({ quality: "cheapest", deferrableShare: share }), 100).find(
        (o) => o.model.id === "together-qwen3.5-9b",
      )!.monthly;
    expect(together(1)).toBeCloseTo(together(0), 9);
  });

  it("applies Meterline's 20% to what is left after the other levers", () => {
    const r = analyseLine(line({ quality: "good-enough", cachedPrefixShare: 0.5 }));
    expect(r.meterlineSaving).toBeCloseTo(r.optimisedMonthly * 0.2, 9);
    expect(r.withMeterlineMonthly).toBeCloseTo(r.optimisedMonthly * 0.8, 9);
  });

  it("reports no savings for an already-efficient line", () => {
    const r = analyseLine(
      line({ modelId: "ministral-3-3b", quality: "cheapest", cachedPrefixShare: 0 }),
    );
    expect(r.currentMonthly - r.optimisedMonthly).toBeCloseTo(0, 9);
  });

  it("totals a multi-line workload and annualises the savings", () => {
    const w = analyseWorkload([
      line({ id: "a" }),
      line({ id: "b", modelId: "claude-opus-5-5", task: "summarisation", deferrableShare: 1 }),
    ]);
    expect(w.lines).toHaveLength(2);
    expect(w.currentMonthly).toBeCloseTo(
      w.lines[0].currentMonthly + w.lines[1].currentMonthly,
      9,
    );
    expect(w.annualSavings).toBeCloseTo((w.currentMonthly - w.optimisedMonthly) * 12, 6);
  });

  it("lists the three cheapest eligible options, cheapest first", () => {
    const opts = topOptions(line({ quality: "good-enough" }));
    expect(opts).toHaveLength(3);
    expect(opts[0].monthly).toBeLessThanOrEqual(opts[1].monthly);
    expect(opts[1].monthly).toBeLessThanOrEqual(opts[2].monthly);
    for (const o of opts) expect(o.tier).toBeLessThanOrEqual(2);
  });

  it("rejects an unknown model id", () => {
    expect(() => analyseLine(line({ modelId: "not-a-model" }))).toThrow(/Unknown model/);
  });
});
