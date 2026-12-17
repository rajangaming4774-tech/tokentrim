# Model quality tiers

The cost engine only recommends a cheaper model if it is in a tier that meets the user's quality requirement for that task type.

| Tier | Meaning | Accepted when the user picks |
|---|---|---|
| 1 | Frontier | "must stay frontier", "good enough", "cheapest that works" |
| 2 | Strong | "good enough", "cheapest that works" |
| 3 | Basic | "cheapest that works" |

Task types: chat, classification/extraction, summarisation, code generation, RAG/Q&A, agentic/multi-step.

## Status: provisional (work in progress)

Right now every model sits at its **provider's own size class**: flagship → tier 1, mid → tier 2, smallest → tier 3. That is the provider's documentation positioning each model, which is the weakest acceptable source. It is not yet backed by benchmarks.

Still to do before submission: for each task type, check a public benchmark or leaderboard and move models whose real results don't match their size class. Each move gets a row in the table below and an entry in `OVERRIDES` in `src/data/tiers.ts`. Where no benchmark covers a model for a task, the size-class default stays and is marked here as a judgement call.

## Overrides (placements that differ from the size class)

| Task type | Model | Tier | Source | Checked |
|---|---|---|---|---|
| — | — | — | None yet | — |

## Default placements (provider size class)

| Provider | Tier 1 (flagship) | Tier 2 (mid) | Tier 3 (small) | Source |
|---|---|---|---|---|
| OpenAI | gpt-6.3-astra | gpt-6.2-sol, gpt-6.1-terra | gpt-6-luna | https://developers.openai.com/api/docs/pricing |
| Anthropic | claude-fable-5-2, claude-opus-5-5 | claude-sonnet-5-5 | claude-haiku-5-5 | https://platform.claude.com/docs/en/about-claude/pricing |
| Google | gemini-4-carbon, gemini-4-neon | gemini-4-hydrogen, gemini-3.8-flash | gemini-3.1-flash-lite | https://ai.google.dev/gemini-api/docs/pricing |
| Mistral | mistral-large-4 | mistral-small-4 | ministral-3-3b | https://docs.mistral.ai/inference/pricing |
| DeepSeek | deepseek-v4-pro | (none: DeepSeek offers two models) | deepseek-flash | https://api-docs.deepseek.com/quick_start/pricing |
| Together AI (open weight) | together-muse-spark-open | together-muse-glimmer-30b | together-qwen3.5-9b | https://www.together.ai/pricing |
