import { describe, expect, it } from "vitest";
import { MODELS, type ProviderId } from "./models";

describe("model price data", () => {
  it("covers at least six providers, each with a flagship and a small model", () => {
    const providers = new Set<ProviderId>(MODELS.map((m) => m.provider));
    expect(providers.size).toBeGreaterThanOrEqual(6);
    for (const p of providers) {
      const sizes = new Set(MODELS.filter((m) => m.provider === p).map((m) => m.sizeClass));
      expect(sizes.has("flagship"), `${p} needs a flagship`).toBe(true);
      expect(sizes.has("small"), `${p} needs a small model`).toBe(true);
    }
  });

  it("has unique ids", () => {
    const ids = MODELS.map((m) => m.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("has positive prices, cheaper cache reads, and a source for every model", () => {
    for (const m of MODELS) {
      expect(m.inputPer1M, m.id).toBeGreaterThan(0);
      expect(m.outputPer1M, m.id).toBeGreaterThan(0);
      if (m.cacheReadPer1M !== undefined) {
        expect(m.cacheReadPer1M, m.id).toBeLessThan(m.inputPer1M);
      }
      if (m.deferredDiscount !== undefined) {
        expect(m.deferredDiscount).toBeGreaterThan(0);
        expect(m.deferredDiscount).toBeLessThan(1);
      }
      expect(m.sourceUrl).toMatch(/^https:\/\//);
      expect(m.checkedOn).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });

  it("includes at least one open-weight model from a hosted provider", () => {
    expect(MODELS.some((m) => m.openWeight && m.provider === "together")).toBe(true);
  });
});
