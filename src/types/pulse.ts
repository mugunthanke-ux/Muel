export type SearchState = "idle" | "loading" | "ready" | "error";

export interface Profile {
  login: string;
  avatarUrl: string;
  name: string | null;
  bio: string | null;
  followers: number;
  publicRepos: number;
  createdAt: string;
  htmlUrl: string;
}

export interface RepositoryInsight {
  id: number;
  name: string;
  description: string | null;
  language: string | null;
  stars: number;
  forks: number;
  openIssues: number;
  updatedAt: string;
  htmlUrl: string;
  contributorsCount: number | null;
  externalContributors: number | null;
  hasReadme: boolean | null;
  healthScore: number;
}

export interface PullRequestSummary {
  total: number;
  merged: number;
  open: number;
  closed: number;
  mergeRate: number;
  monthlyActivity: Array<{ month: string; count: number }>;
  recentMerged: Array<{
    id: number;
    title: string;
    repository: string;
    url: string;
    mergedAt: string;
  }>;
}

export interface EligibilityTracker {
  externalMergedPullRequests: number;
  externalMergedTarget: number;
  repositoriesWith20Contributors: number;
  repositoriesWith20ContributorsTarget: number;
  maintainerCandidate: boolean;
  popularitySignals: {
    stars: number;
    forks: number;
  };
  note: string;
}

export interface ContributionBadges {
  firstContribution: boolean;
  merged10: boolean;
  merged25: boolean;
  merged50: boolean;
  merged100: boolean;
  projectMaintainer: boolean;
  communityBuilder: boolean;
  explorer: boolean;
}

export interface ContributionOverview {
  totalPublicRepositories: number;
  starsReceived: number;
  forksReceived: number;
  issuesOpened: number;
  pullRequestsOpened: number;
  pullRequestsMerged: number;
  pullRequestsClosed: number;
  commitsCount: number | null;
  trend: Array<{ month: string; mergedPrs: number; openedIssues: number }>;
}

export interface PulseData {
  profile: Profile;
  contributionOverview: ContributionOverview;
  eligibilityTracker: EligibilityTracker;
  pullRequestSummary: PullRequestSummary;
  badges: ContributionBadges;
  repositories: RepositoryInsight[];
  isDemo: boolean;
  generatedAt: string;
}

export interface PulseApiResponse {
  data?: PulseData;
  error?: string;
  rateLimitMessage?: string;
}
