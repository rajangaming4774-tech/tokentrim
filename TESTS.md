# Tests

Run everything with:

```
npm test
```

CI runs the same command on every push to `main` (`.github/workflows/ci.yml`), along with lint and type-check.

## `src/engine/costEngine.test.ts`: cost engine (13 tests)

| Test | What it proves |
|---|---|
| prices the current workload from published per-token prices | Hand-checked: 100k requests × (1,000 in × $8 + 200 out × $40) / 1M = $1,600 |
| never counts a saving twice | The four lever savings add up exactly to current minus optimised, and none is negative |
| prices caching on the recommended model, not the one being replaced | Caching savings come from the cheap model you move to, not the expensive one you leave |
| only downgrades to models that meet the quality requirement | "Must stay frontier" keeps a flagship; "cheapest that works" can go to a small model |
| keeps the current model when nothing eligible is cheaper | No downgrade saving is invented |
| routes the assumed easy share to a cheaper small model | Routing saving equals the hand-computed 30% split |
| applies the batch discount only to traffic that can wait | 50% batch on 50% of traffic = 25% off the post-caching cost |
| gives no batch saving on models without a verified batch discount | Together AI models get no batch lever until it's verified |
| applies Meterline's 20% to what is left after the other levers | Meterline is applied last, on the remaining cost |
| reports no savings for an already-efficient line | Small model, no caching, no batch → $0 saved |
| totals a multi-line workload and annualises the savings | Workload totals are the sum of lines; annual = monthly × 12 |
| lists the three cheapest eligible options, cheapest first | The comparison table's data is sorted and respects the quality bar |
| rejects an unknown model id | Bad input fails loudly instead of silently pricing at $0 |

## `src/data/models.test.ts`: price data (4 tests)

| Test | What it proves |
|---|---|
| covers at least six providers, each with a flagship and a small model | Meets the brief's model coverage rule |
| has unique ids | No model can shadow another |
| has sane prices and sources | Prices positive, cache read cheaper than input, discounts between 0 and 1, https source, valid check date |
| includes at least one open-weight model on a hosted provider | Meets the brief's open-weight rule |

## Still to add

- At least 2 tests on validating the LLM intake output against the schema (comes with the plain-English intake feature).
