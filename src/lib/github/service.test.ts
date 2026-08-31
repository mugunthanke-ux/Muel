import { describe, expect, it } from "vitest";
import {
  GithubNotFoundError,
  GithubRateLimitError,
  mapGithubError,
} from "@/lib/github/service";

describe("mapGithubError", () => {
  it("maps generic error message", () => {
    expect(mapGithubError(new Error("boom"))).toEqual({ error: "boom", status: 500 });
  });

  it("maps unknown errors to fallback", () => {
    expect(mapGithubError("oops")).toEqual({
      error: "Unexpected server error while fetching GitHub data.",
      status: 500,
    });
  });

  it("maps GitHub rate-limit errors to 429", () => {
    expect(mapGithubError(new GithubRateLimitError("limit"))).toEqual({
      error: "Rate limit reached",
      rateLimitMessage: "limit",
      status: 429,
    });
  });

  it("maps not-found errors to 404", () => {
    expect(mapGithubError(new GithubNotFoundError("GitHub user not found."))).toEqual({
      error: "GitHub user not found.",
      status: 404,
    });
  });
});
