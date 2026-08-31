import { cache } from "react";
import { unstable_cache } from "next/cache";
import { buildBadges, buildEligibilityTracker, calculateRepositoryHealth, monthKey } from "@/lib/github/metrics";
import { demoPulseData } from "@/lib/github/demo-data";
import type { PulseData, RepositoryInsight } from "@/types/pulse";

const GITHUB_API_BASE_URL = "https://api.github.com";
const GITHUB_TOKEN = process.env.GITHUB_TOKEN;
const DEMO_MODE = process.env.NEXT_PUBLIC_ENABLE_DEMO_MODE === "true";

export class GithubRateLimitError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "GithubRateLimitError";
  }
}

export class GithubNotFoundError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "GithubNotFoundError";
  }
}

async function githubFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const headers = new Headers(init?.headers);
  headers.set("Accept", "application/vnd.github+json");
  headers.set("X-GitHub-Api-Version", "2022-11-28");

  if (GITHUB_TOKEN) {
    headers.set("Authorization", "Bearer " + GITHUB_TOKEN);
  }

  const response = await fetch(`${GITHUB_API_BASE_URL}${path}`, {
    ...init,
    headers,
    next: { revalidate: 600 },
  });

  if (!response.ok) {
    const remaining = response.headers.get("x-ratelimit-remaining");
    if (response.status === 403 && remaining === "0") {
      const reset = response.headers.get("x-ratelimit-reset");
      throw new GithubRateLimitError(
        `GitHub API rate limit reached. Try again after reset time${reset ? ` (${new Date(Number(reset) * 1000).toLocaleString()})` : ""}.`,
      );
    }

    if (response.status === 404) {
      throw new GithubNotFoundError("GitHub user not found.");
    }

    throw new Error(`GitHub API request failed with status ${response.status}.`);
  }

  return (await response.json()) as T;
}

type GitHubRepo = {
  id: number;
  name: string;
  full_name: string;
  description: string | null;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  open_issues_count: number;
  updated_at: string;
  pushed_at: string;
  html_url: string;
  owner: { login: string };
};

type GitHubSearch = {
  total_count: number;
  items: Array<{
    id: number;
    title: string;
    state: "open" | "closed";
    created_at: string;
    closed_at: string | null;
    pull_request?: {
      merged_at?: string | null;
      url: string;
    };
    repository_url: string;
    html_url: string;
  }>;
};

type GitHubUser = {
  login: string;
  avatar_url: string;
  name: string | null;
  bio: string | null;
  followers: number;
  public_repos: number;
  created_at: string;
  html_url: string;
};

const parseTotalFromLinkHeader = (linkHeader: string | null): number | null => {
  if (!linkHeader) return null;
  const match = linkHeader.match(/[?&]page=(\d+)>; rel="last"/);
  return match?.[1] ? Number(match[1]) : null;
};

async function getRepoExtra(owner: string, repo: string) {
  const [contributorsResponse, readmeResponse] = await Promise.all([
    fetch(`${GITHUB_API_BASE_URL}/repos/${owner}/${repo}/contributors?per_page=1&anon=1`, {
      headers: {
        Accept: "application/vnd.github+json",
        ...(GITHUB_TOKEN ? { Authorization: "Bearer " + GITHUB_TOKEN } : {}),
      },
      next: { revalidate: 600 },
    }),
    fetch(`${GITHUB_API_BASE_URL}/repos/${owner}/${repo}/readme`, {
      headers: {
        Accept: "application/vnd.github+json",
        ...(GITHUB_TOKEN ? { Authorization: "Bearer " + GITHUB_TOKEN } : {}),
      },
      next: { revalidate: 600 },
    }),
  ]);

  const contributorsCountFromLink = parseTotalFromLinkHeader(
    contributorsResponse.headers.get("link"),
  );
  const contributorList = contributorsResponse.ok
    ? ((await contributorsResponse.json()) as Array<{ login?: string }>)
    : [];
  const contributorsCount = contributorsCountFromLink ?? contributorList.length;
  const hasReadme = readmeResponse.ok;

  return {
    contributorsCount,
    hasReadme,
  };
}

async function mapWithConcurrency<T, R>(
  items: T[],
  concurrency: number,
  mapper: (item: T) => Promise<R>,
): Promise<R[]> {
  const results: R[] = [];
  for (let index = 0; index < items.length; index += concurrency) {
    const chunk = items.slice(index, index + concurrency);
    const chunkResult = await Promise.all(chunk.map((item) => mapper(item)));
    results.push(...chunkResult);
  }
  return results;
}

async function getCommitCount(username: string): Promise<number | null> {
  try {
    const response = await fetch(
      `${GITHUB_API_BASE_URL}/search/commits?q=author:${username}&per_page=1`,
      {
        headers: {
          Accept: "application/vnd.github.cloak-preview+json",
          "X-GitHub-Api-Version": "2022-11-28",
          ...(GITHUB_TOKEN ? { Authorization: "Bearer " + GITHUB_TOKEN } : {}),
        },
        next: { revalidate: 600 },
      },
    );

    if (!response.ok) return null;
    const payload = (await response.json()) as { total_count?: number };
    return payload.total_count ?? null;
  } catch {
    return null;
  }
}

async function fetchPulseDataRaw(username: string): Promise<PulseData> {
  if (DEMO_MODE) {
    return {
      ...demoPulseData,
      profile: { ...demoPulseData.profile, login: username || demoPulseData.profile.login },
      generatedAt: new Date().toISOString(),
    };
  }

  const cleanUsername = username.trim();

  const [profile, repos, totalPrs, mergedPrs, openPrs, closedPrs, commitsCount] =
    await Promise.all([
      githubFetch<GitHubUser>(`/users/${cleanUsername}`),
      githubFetch<GitHubRepo[]>(`/users/${cleanUsername}/repos?per_page=30&sort=updated`),
      githubFetch<GitHubSearch>(`/search/issues?q=author:${cleanUsername}+type:pr&per_page=100`),
      githubFetch<GitHubSearch>(`/search/issues?q=author:${cleanUsername}+type:pr+is:merged&per_page=100&sort=updated&order=desc`),
      githubFetch<GitHubSearch>(`/search/issues?q=author:${cleanUsername}+type:pr+is:open&per_page=1`),
      githubFetch<GitHubSearch>(`/search/issues?q=author:${cleanUsername}+type:pr+is:closed&per_page=1`),
      getCommitCount(cleanUsername),
    ]);

  const externalMergedPullRequests = mergedPrs.items.filter((pr) => {
    const repositoryName = pr.repository_url.split("/repos/")[1] ?? "";
    const owner = repositoryName.split("/")[0];
    return owner && owner.toLowerCase() !== cleanUsername.toLowerCase();
  }).length;

  const repositoryInsights: RepositoryInsight[] = await mapWithConcurrency(
    repos,
    5,
    async (repo) => {
      const { contributorsCount, hasReadme } = await getRepoExtra(repo.owner.login, repo.name);
      const externalContributors =
        repo.owner.login.toLowerCase() === cleanUsername.toLowerCase() && contributorsCount
          ? Math.max(0, contributorsCount - 1)
          : contributorsCount;

      const healthScore = calculateRepositoryHealth({
        stars: repo.stargazers_count,
        forks: repo.forks_count,
        openIssues: repo.open_issues_count,
        contributors: contributorsCount ?? 0,
        hasReadme,
        pushedAt: repo.pushed_at,
      });

      return {
        id: repo.id,
        name: repo.name,
        description: repo.description,
        language: repo.language,
        stars: repo.stargazers_count,
        forks: repo.forks_count,
        openIssues: repo.open_issues_count,
        updatedAt: repo.updated_at,
        htmlUrl: repo.html_url,
        contributorsCount,
        externalContributors,
        hasReadme,
        healthScore,
      };
    },
  );

  const starsReceived = repos.reduce((sum, repo) => sum + repo.stargazers_count, 0);
  const forksReceived = repos.reduce((sum, repo) => sum + repo.forks_count, 0);

  const trendMap = new Map<string, { mergedPrs: number; openedIssues: number }>();

  for (const item of mergedPrs.items) {
    const bucket = monthKey(item.created_at);
    const trend = trendMap.get(bucket) ?? { mergedPrs: 0, openedIssues: 0 };
    trend.mergedPrs += 1;
    trendMap.set(bucket, trend);
  }

  const issueItems = await githubFetch<GitHubSearch>(
    `/search/issues?q=author:${cleanUsername}+type:issue&per_page=100&sort=created&order=desc`,
  );

  for (const item of issueItems.items) {
    const bucket = monthKey(item.created_at);
    const trend = trendMap.get(bucket) ?? { mergedPrs: 0, openedIssues: 0 };
    trend.openedIssues += 1;
    trendMap.set(bucket, trend);
  }

  const sortedTrend = [...trendMap.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-8)
    .map(([month, values]) => ({ month, ...values }));

  const badges = buildBadges(mergedPrs.total_count, repositoryInsights, issueItems.total_count);

  return {
    profile: {
      login: profile.login,
      avatarUrl: profile.avatar_url,
      name: profile.name,
      bio: profile.bio,
      followers: profile.followers,
      publicRepos: profile.public_repos,
      createdAt: profile.created_at,
      htmlUrl: profile.html_url,
    },
    contributionOverview: {
      totalPublicRepositories: profile.public_repos,
      starsReceived,
      forksReceived,
      issuesOpened: issueItems.total_count,
      pullRequestsOpened: totalPrs.total_count,
      pullRequestsMerged: mergedPrs.total_count,
      pullRequestsClosed: closedPrs.total_count,
      commitsCount,
      trend: sortedTrend,
    },
    eligibilityTracker: buildEligibilityTracker(
      externalMergedPullRequests,
      repositoryInsights,
      starsReceived,
      forksReceived,
    ),
    pullRequestSummary: {
      total: totalPrs.total_count,
      merged: mergedPrs.total_count,
      open: openPrs.total_count,
      closed: closedPrs.total_count,
      mergeRate:
        totalPrs.total_count > 0
          ? Number(((mergedPrs.total_count / totalPrs.total_count) * 100).toFixed(2))
          : 0,
      monthlyActivity: sortedTrend.map((entry) => ({ month: entry.month, count: entry.mergedPrs })),
      recentMerged: mergedPrs.items.slice(0, 10).map((item) => ({
        id: item.id,
        title: item.title,
        repository: item.repository_url.split("/repos/")[1] ?? "unknown",
        url: item.html_url,
        mergedAt: item.pull_request?.merged_at ?? item.closed_at ?? item.created_at,
      })),
    },
    badges,
    repositories: repositoryInsights,
    isDemo: false,
    generatedAt: new Date().toISOString(),
  };
}

const getCachedPulseData = unstable_cache(
  async (username: string) => fetchPulseDataRaw(username),
  ["pulse-data"],
  { revalidate: 600 },
);

export const getPulseData = cache(async (username: string): Promise<PulseData> => {
  return getCachedPulseData(username);
});

export function mapGithubError(error: unknown): {
  error: string;
  rateLimitMessage?: string;
  status: number;
} {
  if (error instanceof GithubRateLimitError) {
    return {
      error: "Rate limit reached",
      rateLimitMessage: error.message,
      status: 429,
    };
  }

  if (error instanceof GithubNotFoundError) {
    return { error: error.message, status: 404 };
  }

  if (error instanceof Error) {
    return { error: error.message, status: 500 };
  }

  return { error: "Unexpected server error while fetching GitHub data.", status: 500 };
}
