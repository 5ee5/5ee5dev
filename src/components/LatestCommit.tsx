import CommitDropdown, {
  type CommitInfo,
  type CommitStats,
} from "./CommitDropdown";
import { countRepoCommits, githubHeaders, localMidnight } from "@/lib/github";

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

/**
 * Commits to this site's own repo, today and this year. Refreshed every 10
 * minutes like the latest commit. Null if either count is unavailable.
 */
async function getCommitStats(): Promise<CommitStats | null> {
  const now = new Date();
  const [today, year] = await Promise.all([
    countRepoCommits("5ee5", "5ee5dev", localMidnight(now), 600),
    countRepoCommits(
      "5ee5",
      "5ee5dev",
      localMidnight(new Date(now.getFullYear(), 0, 1)),
      600
    ),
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
