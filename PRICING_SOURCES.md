# Pricing sources

Every price used by the cost engine (`src/data/models.ts`), with the official page it came from and the date it was checked.
All prices are USD per 1M tokens, standard tier, global region, short-context rates.

## OpenAI
- GPT-6.3 Astra: input $8.00 / output $40.00 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-16
- GPT-6.2 Sol: input $2.00 / output $10.00 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-16
- GPT-6.1 Terra: input $1.00 / output $5.00 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-16
- GPT-6 Luna: input $0.10 / output $0.50 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-16
- Prompt caching (30-minute write / read): Astra $10.00 / $0.40, Sol $2.50 / $0.10, Terra $1.25 / $0.05, Luna $0.125 / $0.01 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-16
- Batch API: 50% off input and output (e.g. Astra $4.00 / $20.00) — https://developers.openai.com/api/docs/pricing — checked 2026-12-16

## Anthropic
- Claude Fable 5.2: input $8.00 / output $40.00 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-16
- Claude Opus 5.5: input $4.00 / output $20.00 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-16
- Claude Sonnet 5.5: input $2.00 / output $10.00 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-16
- Claude Haiku 5.5: input $0.10 / output $0.50 per 1M tokens (prompts ≤100k tokens; $0.50 / $2.50 above) — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-16
- Prompt caching (5-minute write / read): Fable 5.2 $10.00 / $0.20, Opus 5.5 $5.00 / $0.20, Sonnet 5.5 $2.50 / $0.10, Haiku 5.5 $0.125 / $0.01 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-16
- Batch API: 50% off input and output — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-16

## Google (Gemini)
- Gemini 4 Carbon: input $4.00 / output $20.00 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-16
- Gemini 4 Neon: input $3.00 / output $15.00 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-16
- Gemini 4 Hydrogen: input $1.50 / output $7.50 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-16
- Gemini 3.8 Flash: input $0.75 / output $3.75 per 1M tokens (promotional until 2026-12-31; $1.50 / $7.50 from 2027-01-01) — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-16
- Gemini 3.1 Flash-Lite: input $0.25 / output $1.50 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-16
- Context caching (read): Carbon $0.20, Neon $0.15, Hydrogen $0.075, 3.8 Flash $0.075, 3.1 Flash-Lite $0.025 per 1M tokens. Gemini 4 models use implicit caching only; from 2027-01-12 cache writes cost 1.25x input. Flash-Lite adds $1.00 per 1M tokens per hour of storage. — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-16
- Batch API: 50% off — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-16

## Mistral
- Mistral Large 4: input $0.70 / output $2.10 per 1M tokens, cached input $0.07 — https://docs.mistral.ai/inference/pricing — checked 2026-12-16
- Mistral Small 4: input $0.15 / output $0.60 per 1M tokens (no cached-input price listed) — https://docs.mistral.ai/inference/pricing — checked 2026-12-16
- Ministral 3 (3B): input $0.10 / output $0.10 per 1M tokens (no cached-input price listed) — https://docs.mistral.ai/inference/pricing — checked 2026-12-16
- Batch processing: 50% off — https://mistral.ai/pricing — checked 2026-12-16

## DeepSeek
- DeepSeek V4 Pro: input $1.32 (cache miss) / $0.044 (cache hit) / output $3.96 per 1M tokens, peak hours — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-16
- DeepSeek V4.1 Flash (`deepseek-flash`): input $0.30 (cache miss) / $0.006 (cache hit) / output $1.20 per 1M tokens, peak hours — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-16
- Off-peak pricing: 50% of peak. Peak is 01:00–04:00 and 06:00–10:00 UTC, Monday–Friday. We model this as DeepSeek's "can wait" lever instead of a Batch API. — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-16
- DeepSeek lists only two chat models, so it has no separate mid-tier model.

## Together AI (open-weight models, hosted)
- Muse Spark Open 816B A42B: input $1.25 (cached $0.15) / output $4.25 per 1M tokens — https://www.together.ai/pricing — checked 2026-12-16
- Muse Glimmer 30B: input $0.35 (cached $0.04) / output $1.50 per 1M tokens — https://www.together.ai/pricing — checked 2026-12-16
- Qwen3.5 9B: input $0.17 / output $0.25 per 1M tokens — https://www.together.ai/pricing — checked 2026-12-16
- Batch API: Together shows a separate batch price list, but its discount has not been verified yet, so the engine applies **no** batch saving for Together models. (To do: verify on Day 2.)

## Assumptions
- Prices are list prices on the standard tier. Priority/fast tiers, regional (data-residency) uplifts and long-context surcharges are not modelled.
- Meterline committed-capacity discount: a flat **20% off list price**, as the brief instructs (an assumption, not a published price).
