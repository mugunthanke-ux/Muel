import type {
  ContributionBadges,
  EligibilityTracker,
  RepositoryInsight,
} from "@/types/pulse";

export const monthKey = (date: string): string => date.slice(0, 7);

export function buildEligibilityTracker(
  externalMergedPullRequests: number,
  repositories: RepositoryInsight[],
  totalStars: number,
  totalForks: number,
): EligibilityTracker {
  const repositoriesWith20Contributors = repositories.filter(
    (repo) => (repo.externalContributors ?? 0) >= 20,
  ).length;

  const maintainerCandidate = repositories.some(
    (repo) => repo.healthScore >= 70 && (repo.externalContributors ?? 0) >= 5,
  );

  return {
    externalMergedPullRequests,
    externalMergedTarget: 100,
    repositoriesWith20Contributors,
    repositoriesWith20ContributorsTarget: 1,
    maintainerCandidate,
    popularitySignals: { stars: totalStars, forks: totalForks },
    note: "Unofficial contribution readiness tracker based on publicly available GitHub data. It does not determine eligibility for any external program.",
  };
}

export function buildBadges(
  mergedPrs: number,
  repositories: RepositoryInsight[],
  issuesOpened: number,
): ContributionBadges {
  const hasExternalContributors = repositories.some(
    (repo) => (repo.externalContributors ?? 0) >= 10,
  );

  return {
    firstContribution: mergedPrs > 0,
    merged10: mergedPrs >= 10,
    merged25: mergedPrs >= 25,
    merged50: mergedPrs >= 50,
    merged100: mergedPrs >= 100,
    projectMaintainer: repositories.some((repo) => repo.healthScore >= 75),
    communityBuilder: hasExternalContributors,
    explorer: issuesOpened > 0,
  };
}

export function calculateRepositoryHealth(input: {
  stars: number;
  forks: number;
  openIssues: number;
  contributors: number;
  hasReadme: boolean;
  pushedAt: string;
}): number {
  const recentDays =
    (Date.now() - new Date(input.pushedAt).getTime()) / (1000 * 60 * 60 * 24);

  let score = 0;
  score += Math.min(25, input.stars / 4);
  score += Math.min(15, input.forks / 3);
  score += Math.min(15, input.contributors * 1.5);
  score += input.hasReadme ? 15 : 0;
  score += input.openIssues <= 20 ? 10 : 5;

  if (recentDays <= 30) score += 20;
  else if (recentDays <= 90) score += 10;

  return Math.max(0, Math.min(100, Math.round(score)));
}
