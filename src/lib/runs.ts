import fs from "node:fs/promises";
import path from "node:path";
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
  /** Runs tagged as races, newest first. */
  races: Race[];
  /** Km per day from January 1, up to today in the current year. */
  days: number[];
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

/** A run as stored in data/, whichever service it came from. */
type StoredRun = Run & {
  /** Wall-clock start without a zone: "2026-12-22T16:23:48". */
  local: string;
  elapsedSeconds: number;
  name: string;
  race: boolean;
};

const DATA_DIR = path.join(process.cwd(), "data");

/**
 * Every run up to `until`, exported from Strava before its API went
 * subscribers-only. Can't be fetched again, so nothing here writes to it.
 */
const ARCHIVE_FILE = path.join(DATA_DIR, "runs-archive.json");

/** The runs since then as Garmin last returned them, for when it's down. */
const LATEST_FILE = path.join(DATA_DIR, "garmin-runs.json");

/** Parsed JSON, or null when the file doesn't exist. */
async function readJson<T>(file: string): Promise<T | null> {
  try {
    return JSON.parse(await fs.readFile(file, "utf8")) as T;
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw err;
  }
}

type Archive = { until: string; runs: StoredRun[] };

/** Without an archive, Garmin supplies everything since FIRST_YEAR. */
const getArchive = async (): Promise<Archive> =>
  (await readJson<Archive>(ARCHIVE_FILE)) ?? {
    until: new Date(FIRST_YEAR, 0, 1).toISOString(),
    runs: [],
  };

/** Midnight on the Monday starting the week that holds `date`, local time. */
function weekStart(date: Date): Date {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return d;
}

const GARMIN = "https://personal.connectapi.garmin.com";

type Activity = {
  activityName?: string;
  /** "2026-12-22 14:23:48", in UTC and in local time. */
  startTimeGMT?: string;
  startTimeLocal?: string;
  /** Metres. */
  distance?: number;
  /** Seconds on the watch's timer, so without pauses. */
  duration?: number;
  elapsedDuration?: number;
  eventType?: { typeKey?: string };
  privacy?: { typeKey?: string };
};

/**
 * Trades the personal API key for a 24-hour access token. Keys last a year at
 * most: make a new one at connect.garmin.com/app/settings/personalApiToken and
 * put it in the same file. It's read on every refresh, so no restart is needed.
 */
async function getAccessToken(): Promise<string> {
  const file = process.env.GARMIN_API_KEY_FILE;
  if (!file) throw new Error("GARMIN_API_KEY_FILE not set");
  const key = (await fs.readFile(file, "utf8")).trim();

  const res = await fetch(
    `${GARMIN}/personalapitoken-service/personal-api/personal-api-key/token`,
    {
      method: "POST",
      headers: { Authorization: `ApiKey ${key}` },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    }
  );
  if (!res.ok) throw new Error(`Garmin token request failed: ${res.status}`);

  // Plain text, sometimes in quotes.
  const token = (await res.text()).trim().replace(/^"|"$/g, "");
  if (!token) throw new Error("Garmin returned no access token");
  return token;
}

const TIMEOUT_MS = 20_000;
const PAGE_SIZE = 100;
/** Only stops a runaway loop; pages come newest first. */
const MAX_PAGES = 100;

/** Runs started after `until`. Throws when Garmin can't be read. */
async function fetchGarminRuns(until: string): Promise<StoredRun[]> {
  const token = await getAccessToken();
  const all: Activity[] = [];
  for (let page = 0; page < MAX_PAGES; page++) {
    const query = new URLSearchParams({
      // "running" covers treadmill, trail, track and the rest.
      activityType: "running",
      // A day early, since Garmin counts local days; `until` does the real cut.
      startDate: new Date(Date.parse(until) - 86400_000).toISOString().slice(0, 10),
      start: String(page * PAGE_SIZE),
      limit: String(PAGE_SIZE),
    });
    const res = await fetch(
      `${GARMIN}/activitylist-service/activities/search/activities?${query}`,
      {
        headers: { Authorization: `Bearer ${token}` },
        signal: AbortSignal.timeout(TIMEOUT_MS),
      }
    );
    if (!res.ok) throw new Error(`Garmin activities failed: ${res.status}`);

    const data: unknown = await res.json();
    if (!Array.isArray(data)) throw new Error("Unexpected Garmin response");
    all.push(...(data as Activity[]));
    if (data.length < PAGE_SIZE) break;
  }

  const runs: StoredRun[] = [];
  for (const a of all) {
    // Never publish runs hidden on Garmin itself.
    if (a.privacy?.typeKey === "private") continue;
    if (!a.startTimeGMT || !a.startTimeLocal) continue;
    const date = `${a.startTimeGMT.replace(" ", "T")}Z`;
    if (Date.parse(date) <= Date.parse(until)) continue;

    const race = a.eventType?.typeKey === "race";
    const movingSeconds = a.duration ?? 0;
    runs.push({
      date,
      local: a.startTimeLocal.replace(" ", "T"),
      km: (a.distance ?? 0) / 1000,
      movingSeconds,
      elapsedSeconds: a.elapsedDuration ?? movingSeconds,
      name: a.activityName ?? (race ? "Race" : "Run"),
      race,
    });
  }

  // Write beside the file and rename, so a crash can't leave half a file. The
  // pid keeps the dev server and production off each other's temporary file.
  await fs.mkdir(DATA_DIR, { recursive: true });
  const tmp = `${LATEST_FILE}.${process.pid}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(runs));
  await fs.rename(tmp, LATEST_FILE);
  return runs;
}

const cachedGarminRuns = unstable_cache(fetchGarminRuns, ["garmin-runs"], {
  revalidate: 3600,
});

/**
 * Hourly-cached. A failure throws inside the cache (so it isn't stored) and
 * falls back to the last good answer, then to none.
 */
async function getGarminRuns(until: string): Promise<StoredRun[]> {
  try {
    return await cachedGarminRuns(until);
  } catch (err) {
    console.error("Garmin runs unavailable, using the saved copy:", err);
    return (await readJson<StoredRun[]>(LATEST_FILE)) ?? [];
  }
}

/** Days from January 1 to `date`, by the calendar rather than the clock. */
const dayOfYear = (date: Date) =>
  (Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) -
    Date.UTC(date.getFullYear(), 0, 1)) /
  86400_000;

const emptyYear = (year: number, now: Date): YearLog => ({
  year,
  km: 0,
  runs: 0,
  longest: null,
  races: [],
  days: Array<number>(
    dayOfYear(year < now.getFullYear() ? new Date(year, 11, 31) : now) + 1
  ).fill(0),
});

function buildRunLog(all: StoredRun[]): RunLog {
  const now = new Date();
  const start = new Date(FIRST_YEAR, 0, 1);
  const firstWeek = weekStart(now);
  firstWeek.setDate(firstWeek.getDate() - 7 * (WEEKS - 1));

  const weeks = Array<number>(WEEKS).fill(0);
  const runs: Run[] = [];
  const byYear = new Map<number, YearLog>();

  for (const { date, km, movingSeconds, elapsedSeconds, name, race, ...r } of all) {
    const run = { km, movingSeconds, date };
    // No zone, so it's read in the server's, which is the athlete's too.
    const local = new Date(r.local);

    if (local >= firstWeek) {
      const index = Math.round(
        (weekStart(local).getTime() - firstWeek.getTime()) / (7 * 86400_000)
      );
      if (index >= 0 && index < WEEKS) weeks[index] += km;
      runs.push(run);
    }

    if (local >= start) {
      const year = local.getFullYear();
      const log = byYear.get(year) ?? emptyYear(year, now);
      byYear.set(year, log);
      log.km += km;
      log.runs += 1;
      log.days[dayOfYear(local)] += km;
      if (!log.longest || km > log.longest.km) log.longest = { ...run, name };
      if (race) log.races.push({ name, km, elapsedSeconds, date });
    }
  }

  runs.sort((a, b) => b.date.localeCompare(a.date));
  const years = [...byYear.values()].sort((a, b) => b.year - a.year);
  for (const { races } of years) {
    races.sort((a, b) => b.date.localeCompare(a.date));
  }
  if (years.length === 0) years.push(emptyYear(now.getFullYear(), now));
  return { weeks, runs, years };
}

/** Running summary, or null when there's nothing at all to show. */
export async function getRunLog(): Promise<RunLog | null> {
  try {
    const archive = await getArchive();
    const all = [...archive.runs, ...(await getGarminRuns(archive.until))];
    return all.length > 0 ? buildRunLog(all) : null;
  } catch (err) {
    console.error("Run log unavailable:", err);
    return null;
  }
}
