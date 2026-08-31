import type { RepositoryInsight } from "@/types/pulse";

export type RepositorySort = "stars" | "forks" | "recent" | "name";

export function sortRepositories(
  repositories: RepositoryInsight[],
  sortBy: RepositorySort,
): RepositoryInsight[] {
  const sorted = [...repositories];
  switch (sortBy) {
    case "stars":
      return sorted.sort((a, b) => b.stars - a.stars);
    case "forks":
      return sorted.sort((a, b) => b.forks - a.forks);
    case "recent":
      return sorted.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
    case "name":
      return sorted.sort((a, b) => a.name.localeCompare(b.name));
  }
}
