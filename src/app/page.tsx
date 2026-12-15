import { MODELS } from "@/data/models";

export default function Home() {
  const providers = new Set(MODELS.map((m) => m.provider)).size;

  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col justify-center gap-6 px-6 py-24">
      <p className="text-sm font-medium uppercase tracking-widest text-emerald-700">
        TokenTrim · coming soon
      </p>
      <h1 className="text-4xl font-bold leading-tight tracking-tight text-zinc-900 sm:text-5xl">
        Find out how much of your LLM bill you can cut.
      </h1>
      <p className="text-lg text-zinc-600">
        Describe your workload and get a free, source-backed savings report: cheaper models
        that meet your quality bar, plus the caching, batch and routing savings you&apos;re
        missing.
      </p>
      <p className="text-sm text-zinc-500">
        Prices for {MODELS.length} models across {providers} providers, checked against official
        pricing pages.
      </p>
    </main>
  );
}
