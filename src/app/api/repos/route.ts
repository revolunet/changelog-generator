import { NextResponse } from "next/server";

const CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes

let cache: { repos: string[]; expiresAt: number } | null = null;

export async function GET() {
  if (cache && Date.now() < cache.expiresAt) {
    return NextResponse.json(cache.repos);
  }
  const orgs = (process.env.ALLOWED_GITHUB_ORGS || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  if (orgs.length === 0) {
    return NextResponse.json([]);
  }

  const headers: Record<string, string> = {
    Accept: "application/vnd.github.v3+json",
    "User-Agent": "changelog-generator",
  };

  if (process.env.GITHUB_TOKEN) {
    headers["Authorization"] = `token ${process.env.GITHUB_TOKEN}`;
  }

  const allRepos: string[] = [];

  await Promise.all(
    orgs.map(async (org) => {
      try {
        const response = await fetch(
          `https://api.github.com/orgs/${org}/repos?per_page=100&sort=updated&type=public`,
          { headers, next: { revalidate: 300 } }
        );

        if (!response.ok) {
          console.error(
            `Failed to fetch repos for org ${org}: ${response.status}`
          );
          return;
        }

        const repos = await response.json();
        repos.forEach((repo: { full_name: string; private: boolean }) => {
          if (!repo.private) {
            allRepos.push(repo.full_name);
          }
        });
      } catch (error) {
        console.error(`Error fetching repos for org ${org}:`, error);
      }
    })
  );

  const sorted = allRepos.sort();
  cache = { repos: sorted, expiresAt: Date.now() + CACHE_TTL_MS };
  return NextResponse.json(sorted);
}
