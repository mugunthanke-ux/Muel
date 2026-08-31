"use client";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import Image from "next/image";
import { Award, GitPullRequest, HeartPulse, Star } from "lucide-react";
import { sortRepositories, type RepositorySort } from "@/lib/github/repository-sort";
import type { PulseData } from "@/types/pulse";

const badgeEntries: Array<{ key: keyof PulseData["badges"]; label: string }> = [
  { key: "firstContribution", label: "First Contribution" },
  { key: "merged10", label: "10 PRs Merged" },
  { key: "merged25", label: "25 PRs Merged" },
  { key: "merged50", label: "50 PRs Merged" },
  { key: "merged100", label: "100 PRs Merged" },
  { key: "projectMaintainer", label: "Project Maintainer" },
  { key: "communityBuilder", label: "Community Builder" },
  { key: "explorer", label: "Open Source Explorer" },
];

interface PulseDashboardProps {
  data: PulseData;
  sortBy: RepositorySort;
  onSortChange: (sortBy: RepositorySort) => void;
}

export function PulseDashboard({ data, sortBy, onSortChange }: PulseDashboardProps) {
  const sortedRepos = sortRepositories(data.repositories, sortBy);

  return (
    <div className="space-y-6">
      {data.isDemo ? (
        <div className="rounded-md border border-amber-300 bg-amber-50 p-3 text-sm text-amber-800 dark:border-amber-800 dark:bg-amber-950/30 dark:text-amber-200">
          Demo mode is enabled because GitHub API credentials are missing. Sample data is shown for preview only.
        </div>
      ) : null}

      <section className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
        <div className="flex flex-wrap items-center gap-4">
          <Image
            src={data.profile.avatarUrl}
            alt={`${data.profile.login} avatar`}
            width={80}
            height={80}
            className="h-20 w-20 rounded-full"
          />
          <div>
            <h2 className="text-2xl font-semibold">{data.profile.name ?? data.profile.login}</h2>
            <p className="text-sm text-slate-600 dark:text-slate-300">{data.profile.bio ?? "No bio provided"}</p>
            <a href={data.profile.htmlUrl} className="text-sm text-blue-600 hover:underline" target="_blank" rel="noreferrer">
              View GitHub profile
            </a>
          </div>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          ["Public Repositories", data.contributionOverview.totalPublicRepositories],
          ["Followers", data.profile.followers],
          ["Stars Received", data.contributionOverview.starsReceived],
          ["Forks", data.contributionOverview.forksReceived],
          ["Issues Opened", data.contributionOverview.issuesOpened],
          ["PRs Opened", data.contributionOverview.pullRequestsOpened],
          ["PRs Merged", data.contributionOverview.pullRequestsMerged],
          ["Merge Rate", `${data.pullRequestSummary.mergeRate}%`],
        ].map(([label, value]) => (
          <article key={label} className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
            <p className="text-xs uppercase tracking-wide text-slate-500">{label}</p>
            <p className="mt-2 text-2xl font-bold">{value}</p>
          </article>
        ))}
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <article className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
          <div className="mb-3 flex items-center gap-2 text-sm font-semibold"><GitPullRequest size={16} /> Monthly PR Activity</div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.pullRequestSummary.monthlyActivity}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="count" fill="#2563eb" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </article>

        <article className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
          <div className="mb-3 flex items-center gap-2 text-sm font-semibold"><HeartPulse size={16} /> Contribution Trends</div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.contributionOverview.trend}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Area type="monotone" dataKey="mergedPrs" stroke="#0f766e" fill="#99f6e4" />
                <Area type="monotone" dataKey="openedIssues" stroke="#9333ea" fill="#ddd6fe" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </article>
      </section>

      <section className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
        <h3 className="mb-2 flex items-center gap-2 font-semibold"><Award size={16} /> Contributor Recognition</h3>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {badgeEntries.map((badge) => (
            <div
              key={badge.key}
              className={`rounded-md border p-3 text-sm ${data.badges[badge.key] ? "border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-200" : "border-slate-300 text-slate-500 dark:border-slate-700 dark:text-slate-300"}`}
            >
              {badge.label}
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
        <h3 className="mb-2 flex items-center gap-2 font-semibold"><Star size={16} /> Unofficial Contribution Readiness Tracker</h3>
        <p className="text-sm text-slate-600 dark:text-slate-300">{data.eligibilityTracker.note}</p>
        <ul className="mt-3 space-y-2 text-sm">
          <li>
            External merged PRs: {data.eligibilityTracker.externalMergedPullRequests}/{data.eligibilityTracker.externalMergedTarget}
          </li>
          <li>
            Repositories with 20+ external contributors: {data.eligibilityTracker.repositoriesWith20Contributors}/
            {data.eligibilityTracker.repositoriesWith20ContributorsTarget}
          </li>
          <li>Popularity signals: {data.eligibilityTracker.popularitySignals.stars} stars · {data.eligibilityTracker.popularitySignals.forks} forks</li>
          <li>Maintainer/core contributor indicator: {data.eligibilityTracker.maintainerCandidate ? "Likely" : "Not enough signal yet"}</li>
        </ul>
      </section>

      <section className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
        <div className="mb-3 flex items-center justify-between gap-2">
          <h3 className="font-semibold">Repository Explorer & Health (Unofficial heuristic, not an OpenSSF score)</h3>
          <select
            aria-label="Sort repositories"
            className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
            value={sortBy}
            onChange={(event) => onSortChange(event.target.value as RepositorySort)}
          >
            <option value="stars">Sort by Stars</option>
            <option value="forks">Sort by Forks</option>
            <option value="recent">Sort by Recent Activity</option>
            <option value="name">Sort by Name</option>
          </select>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="text-xs text-slate-500">
              <tr>
                <th className="py-2">Repository</th>
                <th className="py-2">Language</th>
                <th className="py-2">Stars</th>
                <th className="py-2">Forks</th>
                <th className="py-2">Open Issues</th>
                <th className="py-2">Contributors</th>
                <th className="py-2">Health</th>
                <th className="py-2">Updated</th>
              </tr>
            </thead>
            <tbody>
              {sortedRepos.map((repo) => (
                <tr key={repo.id} className="border-t border-slate-200 dark:border-slate-800">
                  <td className="py-2">
                    <a className="font-medium text-blue-600 hover:underline" href={repo.htmlUrl} target="_blank" rel="noreferrer">
                      {repo.name}
                    </a>
                    <p className="max-w-xs text-xs text-slate-500">{repo.description ?? "No description"}</p>
                  </td>
                  <td className="py-2">{repo.language ?? "N/A"}</td>
                  <td className="py-2">{repo.stars}</td>
                  <td className="py-2">{repo.forks}</td>
                  <td className="py-2">{repo.openIssues}</td>
                  <td className="py-2">{repo.contributorsCount ?? "N/A"}</td>
                  <td className="py-2">{repo.healthScore}/100</td>
                  <td className="py-2">{new Date(repo.updatedAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
        <h3 className="font-semibold">Recent Merged Pull Requests</h3>
        <ul className="mt-2 space-y-2 text-sm">
          {data.pullRequestSummary.recentMerged.map((pr) => (
            <li key={pr.id}>
              <a className="text-blue-600 hover:underline" href={pr.url} target="_blank" rel="noreferrer">
                {pr.title}
              </a>{" "}
              <span className="text-slate-500">({pr.repository})</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
