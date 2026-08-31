import { describe, expect, it } from "vitest";
import { sortRepositories } from "@/lib/github/repository-sort";
import type { RepositoryInsight } from "@/types/pulse";

const repos: RepositoryInsight[] = [
  {
    id: 1,
    name: "zeta",
    description: null,
    language: null,
    stars: 5,
    forks: 2,
    openIssues: 0,
    updatedAt: "2026-01-01T00:00:00Z",
    htmlUrl: "",
    contributorsCount: null,
    externalContributors: null,
    hasReadme: true,
    healthScore: 60,
  },
  {
    id: 2,
    name: "alpha",
    description: null,
    language: null,
    stars: 10,
    forks: 1,
    openIssues: 0,
    updatedAt: "2026-02-01T00:00:00Z",
    htmlUrl: "",
    contributorsCount: null,
    externalContributors: null,
    hasReadme: true,
    healthScore: 70,
  },
];

describe("sortRepositories", () => {
  it("sorts by stars desc", () => {
    expect(sortRepositories(repos, "stars")[0].name).toBe("alpha");
  });

  it("sorts by forks desc", () => {
    expect(sortRepositories(repos, "forks")[0].name).toBe("zeta");
  });

  it("sorts by recent activity desc", () => {
    expect(sortRepositories(repos, "recent")[0].name).toBe("alpha");
  });

  it("sorts by name asc", () => {
    expect(sortRepositories(repos, "name")[0].name).toBe("alpha");
  });
});
