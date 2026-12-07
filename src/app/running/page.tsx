import type { Metadata } from "next";
import Link from "next/link";
import Header from "@/components/Header";
import { getRunLog, WEEKS, type RunLog } from "@/lib/strava";
import { formatRelativeTime } from "@/lib/time";

export const metadata: Metadata = {
  title: "Running",
  description: "Weekly mileage and recent runs by 5ee5, pulled from Strava.",
  alternates: { canonical: "/running" },
  openGraph: {
    title: "Running",
    description: "Weekly mileage, races and recent runs by 5ee5.",
    url: "/running",
    siteName: "5ee5.dev",
  },
};

/** How many runs the table lists. */
const RECENT = 10;

const STRAVA_PROFILE = "https://www.strava.com/athletes/108786215";

function clock(totalSeconds: number): string {
  const s = Math.round(totalSeconds);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = String(s % 60).padStart(2, "0");
  return h > 0 ? `${h}:${String(m).padStart(2, "0")}:${sec}` : `${m}:${sec}`;
}

const km = (n: number) => n.toFixed(1);
const shortDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric" });
const pace = (seconds: number, distance: number) =>
  distance > 0 ? `${clock(seconds / distance)}/km` : "--";

function Stat({ label, value, unit }: { label: string; value: string; unit?: string }) {
  return (
    <div className="card grid content-start gap-1 p-6">
      <dt className="text-muted">{label}</dt>
      <dd className="font-display text-6xl leading-none text-accent-text glow">
        {value}
        {unit && <span className="ml-2 text-2xl text-muted">{unit}</span>}
      </dd>
    </div>
  );
}

export default async function RunningPage() {
  const log = await getRunLog();

  return (
    <>
      <Header />
      <main id="main" className="layout">
        <Link href="/" className="back-link">
          $ cd ~
        </Link>

        <div>
          <p className="text-muted">$ tail ~/runs.log</p>
          <h1 className="font-display text-[72px] leading-none text-accent-text glow">
            running/
          </h1>
          <a
            href={STRAVA_PROFILE}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-github mt-4"
          >
            <i className="fa-brands fa-strava" /> follow on strava ↗
          </a>
        </div>

        {log ? <RunLogView {...log} /> : (
          <p className="card p-6 text-muted">
            strava: connection refused. Try again later.
          </p>
        )}
      </main>
    </>
  );
}

/** Road distances a few hundred metres apart count as the same event. */
const distanceClass = (distance: number) => Math.round(distance);

/**
 * Dates of the races that were the fastest of the year at their distance.
 * A distance raced only once has nothing to beat, so it gets no tag.
 */
function seasonBests(races: RunLog["races"]): Set<string> {
  const byDistance = new Map<number, RunLog["races"]>();
  for (const race of races) {
    const key = distanceClass(race.km);
    byDistance.set(key, [...(byDistance.get(key) ?? []), race]);
  }
  const best = new Set<string>();
  for (const group of byDistance.values()) {
    if (group.length < 2) continue;
    best.add(
      group.reduce((a, b) => (b.elapsedSeconds < a.elapsedSeconds ? b : a)).date
    );
  }
  return best;
}

function RunLogView({ weeks, runs, year, ytd, longest, races }: RunLog) {
  const bests = seasonBests(races);
  const total = weeks.reduce((a, b) => a + b, 0);
  const totalSeconds = runs.reduce((a, r) => a + r.movingSeconds, 0);
  const totalKm = runs.reduce((a, r) => a + r.km, 0);
  const max = Math.max(...weeks, 1);

  return (
    <>
      <dl className="grid grid-cols-4 gap-5 narrow:grid-cols-2 max-sm:grid-cols-1">
        <Stat label="this week" value={km(weeks[WEEKS - 1])} unit="km" />
        <Stat label={`last ${WEEKS} weeks`} value={km(total)} unit="km" />
        <Stat
          label={`${year} · ${ytd.runs} runs`}
          value={String(Math.round(ytd.km))}
          unit="km"
        />
        <Stat
          label="avg pace"
          value={totalKm > 0 ? clock(totalSeconds / totalKm) : "--"}
          unit="/km"
        />
      </dl>

      <section className="card p-6">
        <h2 className="prompt">$ runstat --weekly</h2>
        <div
          role="img"
          aria-label={`Kilometres per week, oldest first: ${weeks.map(km).join(", ")}`}
          className="flex h-40 items-end gap-2"
        >
          {weeks.map((w, i) => (
            <div key={i} className="group flex h-full flex-1 flex-col justify-end">
              <span className="mb-1 text-center text-[12px] text-muted opacity-0 transition-opacity group-hover:opacity-100">
                {km(w)}
              </span>
              <span
                // Zero weeks keep a 2px stub so the baseline reads as a gap.
                style={{ height: w === 0 ? "2px" : `${(w / max) * 85}%` }}
                className={
                  w === 0
                    ? "bg-edge"
                    : i === WEEKS - 1
                      ? "bg-accent-text"
                      : "bg-muted/60 transition-colors group-hover:bg-muted"
                }
              />
            </div>
          ))}
        </div>
        <div className="mt-2 flex justify-between text-[13px] text-muted">
          <span>{WEEKS - 1} wks ago</span>
          <span>this week</span>
        </div>
      </section>

      <section className="card p-6">
        <h2 className="prompt">$ grep race ~/runs.log</h2>
        {longest && (
          <p className="mb-4 text-muted">
            longest this year:{" "}
            <span className="text-accent-text">{km(longest.km)} km</span>,{" "}
            {longest.name} ({shortDate(longest.date)})
          </p>
        )}
        {races.length === 0 ? (
          <p className="text-muted">no races in {year} yet.</p>
        ) : (
          <table className="w-full text-left">
            <thead className="text-muted">
              <tr>
                <th className="pb-2 font-normal">date</th>
                <th className="pb-2 font-normal">race</th>
                <th className="pb-2 font-normal">dist</th>
                <th className="pb-2 font-normal">time</th>
              </tr>
            </thead>
            <tbody>
              {races.map((r, i) => (
                <tr key={r.date} className="border-t border-edge">
                  <td className="py-2 pr-4 whitespace-nowrap text-muted">
                    {shortDate(r.date)}
                  </td>
                  <td className="py-2 pr-4">
                    {r.name}
                    {/* Races are newest first, so the flag marks the latest. */}
                    {i === 0 && (
                      <span className="ml-2" title="latest race" aria-hidden>
                        🏁
                      </span>
                    )}
                    {bests.has(r.date) && (
                      <span
                        className="tag ml-2 px-1.5 py-0.5 text-accent-text"
                        title={`fastest ${distanceClass(r.km)} km of ${year}`}
                      >
                        SB
                      </span>
                    )}
                  </td>
                  <td className="py-2 pr-4 whitespace-nowrap text-accent-text">
                    {km(r.km)} km
                  </td>
                  <td className="py-2 whitespace-nowrap">
                    {clock(r.elapsedSeconds)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      <section className="card p-6">
        <h2 className="prompt">$ ls -t ~/runs | head -{RECENT}</h2>
        {runs.length === 0 ? (
          <p className="text-muted">no runs in {WEEKS} weeks.</p>
        ) : (
          <table className="w-full text-left">
            <thead className="text-muted">
              <tr>
                <th className="pb-2 font-normal">when</th>
                <th className="pb-2 font-normal">dist</th>
                <th className="pb-2 font-normal">time</th>
                <th className="pb-2 font-normal">pace</th>
              </tr>
            </thead>
            <tbody>
              {runs.slice(0, RECENT).map((r) => (
                <tr key={r.date} className="border-t border-edge">
                  <td className="py-2 text-muted">{formatRelativeTime(r.date)}</td>
                  <td className="py-2 text-accent-text">{km(r.km)} km</td>
                  <td className="py-2">{clock(r.movingSeconds)}</td>
                  <td className="py-2">{pace(r.movingSeconds, r.km)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </>
  );
}
