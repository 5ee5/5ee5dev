import { unstable_cache } from "next/cache";

/** How many weeks the chart covers, this week included. */
export const WEEKS = 12;

/** The first year the page keeps. Move it back to show older ones too. */
const FIRST_YEAR = 2026;

export type Run = {
  km: number;
  movingSeconds: number;
  /** ISO timestamp in UTC. */
  date: string;
};

export type Race = {
  name: string;
  km: number;
  /** Elapsed, not moving, time: what the clock said at the finish. */
  elapsedSeconds: number;
  date: string;
};

export type YearLog = {
  year: number;
  km: number;
  runs: number;
  /** Longest run of the year. */
  longest: (Run & { name: string }) | null;
  /** Runs tagged as races on Strava, newest first. */
  races: Race[];
};

export type RunLog = {
  /** Kilometres per Monday-based week, oldest first; the last is this week. */
  weeks: number[];
  /** Every run in those weeks, newest first. */
  runs: Run[];
  /**
   * Calendar years since FIRST_YEAR, newest first. A year is listed once it has
   * a run, so the last one stays up through the first days of January. Never
   * empty: with no runs at all, it holds the current year at zero.
   */
  years: YearLog[];
};

/** "1 run", "257 runs". */
export const runCount = (n: number) => `${n} run${n === 1 ? "" : "s"}`;

type Activity = {
  sport_type?: string;
  distance?: number;
  moving_time?: number;
  start_date?: string;
  start_date_local?: string;
  private?: boolean;
  visibility?: string;
  name?: string;
  elapsed_time?: number;
  /** 1 marks a race for runs. */
  workout_type?: number | null;
  device_name?: string;
  external_id?: string;
};

const RUN_TYPES = new Set(["Run", "TrailRun", "VirtualRun"]);

/** Runs starting this close together are one run recorded twice. */
const DUPLICATE_WINDOW_MS = 10 * 60_000;

const isGarmin = (a: Activity) =>
  /garmin/i.test(a.device_name ?? "") || /^garmin_/.test(a.external_id ?? "");

/**
 * Treadmill sessions arrive twice: once from the machine and once from the
 * watch. Drop the Garmin copy when another device logged a run at the same
 * time; a Garmin run with no twin stays.
 */
function dropDuplicates(runs: Activity[]): Activity[] {
  const time = (a: Activity) => Date.parse(a.start_date ?? "");
  return runs.filter(
    (a) =>
      !isGarmin(a) ||
      !runs.some(
        (b) =>
          b !== a &&
          !isGarmin(b) &&
          Math.abs(time(a) - time(b)) <= DUPLICATE_WINDOW_MS
      )
  );
}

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

/**
 * Strava's page cap. MAX_PAGES only stops a runaway loop: with `after`, pages
 * come oldest first, so hitting it would lose the newest runs.
 */
const PAGE_SIZE = 200;
const MAX_PAGES = 50;

async function fetchActivities(token: string, after: Date): Promise<Activity[]> {
  const all: Activity[] = [];
  for (let page = 1; page <= MAX_PAGES; page++) {
    const res = await fetch(
      `https://www.strava.com/api/v3/athlete/activities?after=${Math.floor(
        after.getTime() / 1000
      )}&per_page=${PAGE_SIZE}&page=${page}`,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    if (!res.ok) throw new Error(`Strava activities failed: ${res.status}`);

    const data: unknown = await res.json();
    if (!Array.isArray(data)) throw new Error("Unexpected Strava response");
    all.push(...(data as Activity[]));
    if (data.length < PAGE_SIZE) break;
  }
  return all;
}

const emptyYear = (year: number): YearLog => ({
  year,
  km: 0,
  runs: 0,
  longest: null,
  races: [],
});

async function fetchRunLog(): Promise<RunLog> {
  const token = await getAccessToken();
  const now = new Date();
  const start = new Date(FIRST_YEAR, 0, 1);
  const firstWeek = weekStart(now);
  firstWeek.setDate(firstWeek.getDate() - 7 * (WEEKS - 1));

  const data = await fetchActivities(token, firstWeek < start ? firstWeek : start);

  const weeks = Array<number>(WEEKS).fill(0);
  const runs: Run[] = [];
  const byYear = new Map<number, YearLog>();

  const candidates = data.filter(
    (a) =>
      a.sport_type &&
      RUN_TYPES.has(a.sport_type) &&
      // Never publish runs hidden on Strava itself.
      !a.private &&
      a.visibility !== "only_me" &&
      a.start_date &&
      a.start_date_local
  );

  for (const a of dropDuplicates(candidates)) {
    if (!a.start_date || !a.start_date_local) continue;

    const km = (a.distance ?? 0) / 1000;
    const run = { km, movingSeconds: a.moving_time ?? 0, date: a.start_date };
    // start_date_local is wall-clock time tagged "Z"; dropping the Z reads it
    // as the server's local time, which is the same zone as the athlete.
    const local = new Date(a.start_date_local.replace(/Z$/, ""));

    if (local >= firstWeek) {
      const index = Math.round(
        (weekStart(local).getTime() - firstWeek.getTime()) / (7 * 86400_000)
      );
      if (index >= 0 && index < WEEKS) weeks[index] += km;
      runs.push(run);
    }

    if (local >= start) {
      const year = local.getFullYear();
      const log = byYear.get(year) ?? emptyYear(year);
      byYear.set(year, log);
      log.km += km;
      log.runs += 1;
      if (!log.longest || km > log.longest.km) {
        log.longest = { ...run, name: a.name ?? "Run" };
      }
      if (a.workout_type === 1) {
        log.races.push({
          name: a.name ?? "Race",
          km,
          elapsedSeconds: a.elapsed_time ?? run.movingSeconds,
          date: a.start_date,
        });
      }
    }
  }

  runs.sort((a, b) => b.date.localeCompare(a.date));
  const years = [...byYear.values()].sort((a, b) => b.year - a.year);
  for (const { races } of years) {
    races.sort((a, b) => b.date.localeCompare(a.date));
  }
  if (years.length === 0) years.push(emptyYear(now.getFullYear()));
  return { weeks, runs, years };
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
