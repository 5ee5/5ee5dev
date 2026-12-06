export type RepoMeta = {
  createdAt: string;
  pushedAt: string;
  archived: boolean;
  stars: number;
  language: string | null;
};

type RepoResponse = {
  created_at?: string;
  pushed_at?: string;
  archived?: boolean;
  stargazers_count?: number;
  language?: string | null;
};

/**
 * Anonymous requests are capped at 60/hr per IP. GITHUB_TOKEN is optional --
 * at one request per repo per day the anonymous limit is ample -- but PM2 is
 * started with --update-env, so setting it is enough to pick it up.
 */
export function githubHeaders(): Record<string, string> {
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
  };
  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }
  return headers;
}

function parseRepo(githubUrl: string): { owner: string; repo: string } | null {
  try {
    const url = new URL(githubUrl);
    if (url.hostname !== "github.com") return null;
    const [owner, repo] = url.pathname.replace(/^\/+/, "").split("/");
    if (!owner || !repo) return null;
    return { owner, repo: repo.replace(/\.git$/, "") };
  } catch {
    return null;
  }
}

/**
 * Repo facts for a project detail page. Every failure path returns null so a
 * GitHub outage, a rate limit, or a malformed URL degrades to "no metadata"
 * rather than failing the build.
 */
export async function getRepoMeta(
  githubUrl?: string
): Promise<RepoMeta | null> {
  if (!githubUrl) return null;
  const parsed = parseRepo(githubUrl);
  if (!parsed) return null;

  try {
    const res = await fetch(
      `https://api.github.com/repos/${parsed.owner}/${parsed.repo}`,
      { headers: githubHeaders(), next: { revalidate: 86400 } }
    );
    if (!res.ok) return null;

    const data = (await res.json()) as RepoResponse;
    if (!data.created_at || !data.pushed_at) return null;

    return {
      createdAt: data.created_at,
      pushedAt: data.pushed_at,
      archived: Boolean(data.archived),
      stars: Number(data.stargazers_count) || 0,
      language: data.language ?? null,
    };
  } catch {
    return null;
  }
}

export type CommitCounts = {
  total: number;
  thisYear: number;
  year: number;
};

/**
 * Commits on the default branch, read from a one-per-page listing: the "last"
 * page number in the Link header is the count. With no Link header there is
 * at most one page, so the count is the length of the body.
 */
export async function countRepoCommits(
  owner: string,
  repo: string,
  since?: string,
  revalidate = 3600
): Promise<number | null> {
  const query = since ? `&since=${encodeURIComponent(since)}` : "";
  try {
    const res = await fetch(
      `https://api.github.com/repos/${owner}/${repo}/commits?per_page=1${query}`,
      { headers: githubHeaders(), next: { revalidate } }
    );
    if (!res.ok) return null;

    const last = res.headers
      .get("link")
      ?.match(/[?&]page=(\d+)>;\s*rel="last"/);
    if (last) return Number(last[1]);

    const data: unknown = await res.json();
    return Array.isArray(data) ? data.length : null;
  } catch {
    return null;
  }
}

/**
 * Total and this-year commit counts for a project card. Two requests per
 * repo per hour; anonymous requests share a 60/hr limit per IP, so set
 * GITHUB_TOKEN if more repos are added. Null on any failure.
 */
export async function getCommitCounts(
  githubUrl?: string
): Promise<CommitCounts | null> {
  if (!githubUrl) return null;
  const parsed = parseRepo(githubUrl);
  if (!parsed) return null;

  const year = new Date().getFullYear();
  // Jan 1 in the server's zone, as an absolute instant.
  const since = new Date(year, 0, 1).toISOString();
  const [total, thisYear] = await Promise.all([
    countRepoCommits(parsed.owner, parsed.repo),
    countRepoCommits(parsed.owner, parsed.repo, since),
  ]);
  if (total === null || thisYear === null) return null;
  return { total, thisYear, year };
}

/** Midnight at the start of `date`'s day as ISO 8601 with the server's offset,
    so GitHub reads it in that zone rather than UTC. */
export function localMidnight(date: Date): string {
  const pad = (n: number) => String(Math.abs(n)).padStart(2, "0");
  const offset = -date.getTimezoneOffset();
  const sign = offset >= 0 ? "+" : "-";
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
    date.getDate()
  )}T00:00:00${sign}${pad(Math.trunc(offset / 60))}:${pad(offset % 60)}`;
}

/** Commits matching a commit-search query, e.g. `author:5ee5`. */
async function searchCommitCount(query: string): Promise<number | null> {
  try {
    const res = await fetch(
      `https://api.github.com/search/commits?q=${encodeURIComponent(
        query
      )}&per_page=1`,
      { headers: githubHeaders(), next: { revalidate: 3600 } }
    );
    if (!res.ok) return null;
    const data = (await res.json()) as { total_count?: unknown };
    return typeof data.total_count === "number" ? data.total_count : null;
  } catch {
    return null;
  }
}

/**
 * Public commits authored by 5ee5 across all of GitHub, ever and this year,
 * for the ~/github/* card. Private repos aren't searchable, so they're not in
 * it. Null if either count is unavailable.
 */
export async function getAccountCommitCounts(): Promise<CommitCounts | null> {
  const year = new Date().getFullYear();
  const [total, thisYear] = await Promise.all([
    searchCommitCount("author:5ee5"),
    searchCommitCount(
      `author:5ee5 author-date:>=${localMidnight(new Date(year, 0, 1))}`
    ),
  ]);
  if (total === null || thisYear === null) return null;
  return { total, thisYear, year };
}
