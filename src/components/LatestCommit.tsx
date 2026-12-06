import CommitDropdown, {
  type CommitInfo,
  type CommitStats,
} from "./CommitDropdown";
import { githubHeaders } from "@/lib/github";

type CommitResponse = {
  html_url?: string;
  commit?: {
    message?: string;
    author?: { date?: string } | null;
  };
};

/**
 * Fetched on the server and revalidated every 10 minutes, so visitors never
 * hit the GitHub API themselves. Returns null on any failure -- the dropdown
 * degrades to "No commit found" rather than breaking the header.
 */
async function getLatestCommit(): Promise<CommitInfo | null> {
  try {
    const res = await fetch(
      "https://api.github.com/repos/5ee5/5ee5dev/commits?per_page=1",
      { headers: githubHeaders(), next: { revalidate: 600 } }
    );
    if (!res.ok) return null;

    const data: unknown = await res.json();
    if (!Array.isArray(data) || data.length === 0) return null;

    const latest = data[0] as CommitResponse;
    if (!latest.html_url || !latest.commit?.message) return null;

    return {
      message: latest.commit.message,
      date: latest.commit.author?.date ?? null,
      url: latest.html_url,
    };
  } catch {
    return null;
  }
}

/** Midnight at the start of `date`'s day as ISO 8601 with the server's offset,
    which GitHub search reads in that zone rather than UTC. */
function localMidnight(date: Date): string {
  const pad = (n: number) => String(Math.abs(n)).padStart(2, "0");
  const offset = -date.getTimezoneOffset();
  const sign = offset >= 0 ? "+" : "-";
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
    date.getDate()
  )}T00:00:00${sign}${pad(Math.trunc(offset / 60))}:${pad(offset % 60)}`;
}

async function countCommits(since: string): Promise<number | null> {
  try {
    const res = await fetch(
      `https://api.github.com/search/commits?q=${encodeURIComponent(
        `author:5ee5 author-date:>=${since}`
      )}&per_page=1`,
      { headers: githubHeaders(), next: { revalidate: 600 } }
    );
    if (!res.ok) return null;
    const data = (await res.json()) as { total_count?: unknown };
    return typeof data.total_count === "number" ? data.total_count : null;
  } catch {
    return null;
  }
}

/**
 * Public commits authored by 5ee5 across GitHub, today and this year. Uses
 * the search API, which allows 10 anonymous requests a minute -- two every
 * 10 minutes is well inside that. Null if either count is unavailable.
 */
async function getCommitStats(): Promise<CommitStats | null> {
  const now = new Date();
  const [today, year] = await Promise.all([
    countCommits(localMidnight(now)),
    countCommits(localMidnight(new Date(now.getFullYear(), 0, 1))),
  ]);
  if (today === null || year === null) return null;
  return { today, year, yearLabel: String(now.getFullYear()) };
}

export default async function LatestCommit() {
  const [commit, stats] = await Promise.all([
    getLatestCommit(),
    getCommitStats(),
  ]);
  return <CommitDropdown commit={commit} stats={stats} />;
}
