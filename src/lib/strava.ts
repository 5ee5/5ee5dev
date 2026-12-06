import { unstable_cache } from "next/cache";

/** How many weeks the chart covers, this week included. */
export const WEEKS = 12;

export type Run = {
  km: number;
  movingSeconds: number;
  /** ISO timestamp in UTC. */
  date: string;
};

export type RunLog = {
  /** Kilometres per Monday-based week, oldest first; the last is this week. */
  weeks: number[];
  /** Every run in those weeks, newest first. */
  runs: Run[];
};

type Activity = {
  sport_type?: string;
  distance?: number;
  moving_time?: number;
  start_date?: string;
  start_date_local?: string;
  private?: boolean;
  visibility?: string;
};

const RUN_TYPES = new Set(["Run", "TrailRun", "VirtualRun"]);

/** Midnight on the Monday starting the week that holds `date`, local time. */
function weekStart(date: Date): Date {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return d;
}

/**
 * Trades the long-lived refresh token for a 6-hour access token. Strava can
 * hand back a new refresh token; it keeps returning the same one in practice,
 * but if the page ever goes blank, re-authorise and update .env.
 */
async function getAccessToken(): Promise<string> {
  const { STRAVA_CLIENT_ID, STRAVA_CLIENT_SECRET, STRAVA_REFRESH_TOKEN } =
    process.env;
  if (!STRAVA_CLIENT_ID || !STRAVA_CLIENT_SECRET || !STRAVA_REFRESH_TOKEN) {
    throw new Error("Strava credentials not set");
  }

  const res = await fetch("https://www.strava.com/oauth/token", {
    method: "POST",
    body: new URLSearchParams({
      client_id: STRAVA_CLIENT_ID,
      client_secret: STRAVA_CLIENT_SECRET,
      grant_type: "refresh_token",
      refresh_token: STRAVA_REFRESH_TOKEN,
    }),
  });
  if (!res.ok) throw new Error(`Strava token refresh failed: ${res.status}`);

  const data = (await res.json()) as { access_token?: string };
  if (!data.access_token) throw new Error("Strava returned no access token");
  return data.access_token;
}

async function fetchRunLog(): Promise<RunLog> {
  const token = await getAccessToken();
  const firstWeek = weekStart(new Date());
  firstWeek.setDate(firstWeek.getDate() - 7 * (WEEKS - 1));

  const res = await fetch(
    `https://www.strava.com/api/v3/athlete/activities?after=${Math.floor(
      firstWeek.getTime() / 1000
    )}&per_page=200`,
    { headers: { Authorization: `Bearer ${token}` } }
  );
  if (!res.ok) throw new Error(`Strava activities failed: ${res.status}`);

  const data: unknown = await res.json();
  if (!Array.isArray(data)) throw new Error("Unexpected Strava response");

  const weeks = Array<number>(WEEKS).fill(0);
  const runs: Run[] = [];

  for (const a of data as Activity[]) {
    if (!a.sport_type || !RUN_TYPES.has(a.sport_type)) continue;
    // Never publish runs hidden on Strava itself.
    if (a.private || a.visibility === "only_me") continue;
    if (!a.start_date || !a.start_date_local) continue;

    const km = (a.distance ?? 0) / 1000;
    // start_date_local is wall-clock time tagged "Z"; dropping the Z reads it
    // as the server's local time, which is the same zone as the athlete.
    const local = new Date(a.start_date_local.replace(/Z$/, ""));
    const index = Math.round(
      (weekStart(local).getTime() - firstWeek.getTime()) / (7 * 86400_000)
    );
    if (index >= 0 && index < WEEKS) weeks[index] += km;

    runs.push({ km, movingSeconds: a.moving_time ?? 0, date: a.start_date });
  }

  runs.sort((a, b) => b.date.localeCompare(a.date));
  return { weeks, runs };
}

const cachedRunLog = unstable_cache(fetchRunLog, ["strava-run-log"], {
  revalidate: 3600,
});

/**
 * Hourly-cached running summary. A failure throws inside the cache (so it
 * isn't stored) and surfaces here as null.
 */
export async function getRunLog(): Promise<RunLog | null> {
  try {
    return await cachedRunLog();
  } catch {
    return null;
  }
}
