import pAll from "p-all";

const CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes
const RECENT_DAYS = 180;
const RECENT_CUTOFF_MS = RECENT_DAYS * 24 * 60 * 60 * 1000;

let cache: { repos: string[]; expiresAt: number } | null = null;

function getGithubHeaders(): Record<string, string> {
  const headers: Record<string, string> = {
    Accept: "application/vnd.github.v3+json",
    "User-Agent": "changelog-generator",
  };
  if (process.env.GITHUB_TOKEN) {
    headers["Authorization"] = `token ${process.env.GITHUB_TOKEN}`;
  }
  return headers;
}

async function fetchReposForOrg(
  org: string,
  headers: Record<string, string>,
): Promise<string[]> {
  console.log(`fetch repos for ${org}`);
  const allRepos: string[] = [];
  let page = 1;

  try {
    while (true) {
      const response = await fetch(
        `https://api.github.com/orgs/${org}/repos?per_page=100&sort=updated&type=public&page=${page}`,
        { headers, next: { revalidate: 30000 } },
      );

      if (!response.ok) {
        console.error(
          `Failed to fetch repos for org ${org}: ${response.status}`,
        );
        break;
      }

      const repos = await response.json();
      if (!repos.length) break;

      const cutoff = Date.now() - RECENT_CUTOFF_MS;
      const recent = repos.filter(
        (repo: { full_name: string; private: boolean; pushed_at: string }) =>
          !repo.private && new Date(repo.pushed_at).getTime() >= cutoff,
      );

      allRepos.push(
        ...recent.map((repo: { full_name: string }) => repo.full_name),
      );

      // Results are sorted by updated desc — stop if this page is already stale
      if (repos.length < 100 || recent.length < repos.length) break;
      page++;
    }
  } catch (error) {
    console.error(`Error fetching repos for org ${org}:`, error);
  }

  return allRepos;
}

export async function fetchAllRepos(): Promise<string[]> {
  if (cache && Date.now() < cache.expiresAt) {
    return cache.repos;
  }

  const orgs = (process.env.ALLOWED_GITHUB_ORGS || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  if (orgs.length === 0) {
    return [];
  }

  const headers = getGithubHeaders();

  const results = await pAll(
    orgs.map((org) => () => fetchReposForOrg(org, headers)),
    { concurrency: 3 },
  );

  const sorted = results.flat().sort();
  cache = { repos: sorted, expiresAt: Date.now() + CACHE_TTL_MS };
  return sorted;
}
