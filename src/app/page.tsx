"use client";

import { useState } from "react";
import { Globe, Search } from "lucide-react";
import { EmptyState } from "@/components/empty-state";
import { ErrorState } from "@/components/error-state";
import { LoadingSkeleton } from "@/components/loading-skeleton";
import { PulseDashboard } from "@/components/pulse-dashboard";
import { ThemeToggle } from "@/components/theme-toggle";
import type { RepositorySort } from "@/lib/github/repository-sort";
import type { PulseApiResponse, PulseData, SearchState } from "@/types/pulse";

export default function Home() {
  const [username, setUsername] = useState("");
  const [state, setState] = useState<SearchState>("idle");
  const [sortBy, setSortBy] = useState<RepositorySort>("stars");
  const [result, setResult] = useState<PulseData | null>(null);
  const [error, setError] = useState<{ message: string; rateLimit?: string } | null>(null);

  const runSearch = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!username.trim()) return;

    setState("loading");
    setError(null);

    try {
      const response = await fetch(`/api/pulse/${encodeURIComponent(username.trim())}`);
      const payload = (await response.json()) as PulseApiResponse;

      if (!response.ok || !payload.data) {
        setResult(null);
        setError({
          message: payload.error ?? "Request failed.",
          rateLimit: payload.rateLimitMessage,
        });
        setState("error");
        return;
      }

      setResult(payload.data);
      setState("ready");
    } catch (requestError) {
      setState("error");
      setResult(null);
      const message = requestError instanceof Error ? requestError.message : "Unexpected error.";
      setError({
        message,
      });
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-6">
        <h1 className="text-xl font-bold">OpenSource Pulse</h1>
        <ThemeToggle />
      </header>

      <main className="mx-auto w-full max-w-6xl space-y-8 px-4 pb-12">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-sm uppercase tracking-wide text-blue-600">Analyze your GitHub contributions</p>
          <h2 className="mt-2 text-3xl font-bold">Track and understand your open-source impact</h2>
          <p className="mt-3 max-w-2xl text-sm text-slate-600 dark:text-slate-300">
            OpenSource Pulse is a free dashboard for students, maintainers, and contributors. It evaluates
            publicly available GitHub activity and provides an unofficial contribution readiness tracker.
          </p>

          <form onSubmit={runSearch} className="mt-5 flex flex-col gap-3 sm:flex-row">
            <label htmlFor="username" className="sr-only">
              GitHub username
            </label>
            <input
              id="username"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              placeholder="Enter GitHub username"
              className="w-full rounded-md border border-slate-300 bg-white px-4 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
              autoComplete="off"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
            >
              <Search size={16} /> Analyze
            </button>
          </form>
        </section>

        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            "GitHub profile and contribution analytics",
            "Repository explorer with health scoring",
            "Pull request trends and merged PR highlights",
            "Badges and unofficial readiness milestones",
          ].map((feature) => (
            <article key={feature} className="rounded-xl border border-slate-200 bg-white p-4 text-sm dark:border-slate-800 dark:bg-slate-900">
              {feature}
            </article>
          ))}
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <h3 className="font-semibold">How it works</h3>
          <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm text-slate-600 dark:text-slate-300">
            <li>Enter a GitHub username.</li>
            <li>Data is fetched from GitHub REST APIs on the server.</li>
            <li>Metrics and charts are generated from public activity.</li>
          </ol>
          <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
            Privacy notice: by default, OpenSource Pulse does not permanently store GitHub usernames or personal data.
          </p>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <h3 className="font-semibold">Open-source mission</h3>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
            Encourage transparent and measurable collaboration in open source through accessible analytics.
          </p>
          <a
            href="https://github.com/mugunthanke-ux/Muel"
            className="mt-3 inline-flex items-center gap-2 text-sm text-blue-600 hover:underline"
            target="_blank"
            rel="noreferrer"
          >
            <Globe size={16} /> GitHub Repository Link
          </a>
        </section>

        {state === "idle" ? <EmptyState /> : null}
        {state === "loading" ? <LoadingSkeleton /> : null}
        {state === "error" && error ? <ErrorState message={error.message} rateLimitMessage={error.rateLimit} /> : null}
        {state === "ready" && result ? (
          <PulseDashboard data={result} sortBy={sortBy} onSortChange={setSortBy} />
        ) : null}
      </main>

      <footer className="border-t border-slate-200 py-6 text-center text-sm text-slate-500 dark:border-slate-800 dark:text-slate-400">
        OpenSource Pulse • Built with Next.js •
        <a
          className="ml-1 text-blue-600 hover:underline"
          href="https://github.com/mugunthanke-ux/Muel"
          target="_blank"
          rel="noreferrer"
        >
          Source Code
        </a>
      </footer>
    </div>
  );
}
