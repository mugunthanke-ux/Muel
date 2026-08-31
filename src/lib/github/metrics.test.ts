import { describe, expect, it } from "vitest";
import { buildBadges, buildEligibilityTracker, calculateRepositoryHealth } from "@/lib/github/metrics";
import type { RepositoryInsight } from "@/types/pulse";

const repository: RepositoryInsight = {
  id: 1,
  name: "repo",
  description: null,
  language: "TypeScript",
  stars: 100,
  forks: 30,
  openIssues: 4,
  updatedAt: new Date().toISOString(),
  htmlUrl: "https://github.com/example/repo",
  contributorsCount: 30,
  externalContributors: 22,
  hasReadme: true,
  healthScore: 85,
};

describe("calculateRepositoryHealth", () => {
  it("returns bounded score from weighted inputs", () => {
    const score = calculateRepositoryHealth({
      stars: 140,
      forks: 30,
      openIssues: 6,
      contributors: 12,
      hasReadme: true,
      pushedAt: new Date().toISOString(),
    });

    expect(score).toBeGreaterThan(0);
    expect(score).toBeLessThanOrEqual(100);
  });
});

describe("buildEligibilityTracker", () => {
  it("evaluates unofficial readiness milestones", () => {
    const tracker = buildEligibilityTracker(55, [repository], 300, 40);

    expect(tracker.externalMergedPullRequests).toBe(55);
    expect(tracker.repositoriesWith20Contributors).toBe(1);
    expect(tracker.maintainerCandidate).toBe(true);
    expect(tracker.note).toContain("Unofficial");
  });
});

describe("buildBadges", () => {
  it("awards badges based on measurable activity", () => {
    const badges = buildBadges(54, [repository], 12);

    expect(badges.firstContribution).toBe(true);
    expect(badges.merged10).toBe(true);
    expect(badges.merged25).toBe(true);
    expect(badges.merged50).toBe(true);
    expect(badges.merged100).toBe(false);
    expect(badges.communityBuilder).toBe(true);
  });
});
