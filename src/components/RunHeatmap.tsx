import type { CSSProperties } from "react";

/** Shortest distance, in km, for each shade; the last one is open-ended. */
const LEVELS = [
  { from: 0, shade: "bg-accent-text/30" },
  { from: 10, shade: "bg-accent-text/50" },
  { from: 15, shade: "bg-accent-text/75" },
  { from: 25, shade: "bg-accent-text" },
];

const shadeOf = (km: number) => LEVELS.findLast((l) => km >= l.from)?.shade;

const DAY_MS = 86400_000;

/** A transparent border spaces the squares, so columns stay equally wide. */
const SQUARE = "border-[1.5px] border-transparent bg-clip-padding";

/**
 * A square per day of `year`, a column per Monday-based week. `days` holds the
 * km for each day from January 1; days past its end haven't happened yet. On
 * phones the two halves of the year stack.
 */
export default function RunHeatmap({ year, days }: { year: number; days: number[] }) {
  // UTC throughout, so clock changes can't shift a day.
  const jan1 = Date.UTC(year, 0, 1);
  const length = (Date.UTC(year + 1, 0, 1) - jan1) / DAY_MS;
  // Empty squares before January 1 in its week.
  const offset = (new Date(jan1).getUTCDay() + 6) % 7;
  const weekOf = (day: number) => Math.floor((day + offset) / 7);

  const months = Array.from({ length: 12 }, (_, m) => ({
    label: new Date(Date.UTC(year, m, 1)).toLocaleDateString("en-US", {
      month: "short",
      timeZone: "UTC",
    }),
    week: weekOf((Date.UTC(year, m, 1) - jan1) / DAY_MS),
  }));

  const weeks = weekOf(length - 1) + 1;
  // The second half starts on the week that holds July 1.
  const split = months[6].week;
  const halves = [
    { start: 0, end: split },
    { start: split, end: weeks },
  ];
  const phoneColumns = Math.max(split, weeks - split);
  const active = days.filter((km) => km > 0).length;

  return (
    <div className="mb-6">
      <div
        role="img"
        aria-label={`Calendar of ${year}: ran on ${active} day${active === 1 ? "" : "s"}`}
        className="flex max-sm:flex-col max-sm:gap-3"
      >
        {halves.map(({ start, end }) => (
          <div
            key={start}
            style={
              {
                "--grow": end - start,
                "--columns": end - start,
                "--phone-columns": phoneColumns,
              } as CSSProperties
            }
            className="grid min-w-0 grow-(--grow) basis-0 grid-cols-[repeat(var(--columns),minmax(0,1fr))] max-sm:grid-cols-[repeat(var(--phone-columns),minmax(0,1fr))]"
          >
            {months
              .filter((m) => m.week >= start && m.week < end)
              .map((m) => (
                <span
                  key={m.label}
                  style={{ gridColumn: `${m.week - start + 1} / span 4`, gridRow: 1 }}
                  className="mb-1 text-[12px] text-muted"
                >
                  {m.label.toLowerCase()}
                </span>
              ))}
            {Array.from({ length }, (_, day) => day)
              .filter((day) => weekOf(day) >= start && weekOf(day) < end)
              .map((day) => {
                const km = days[day];
                return (
                  <span
                    key={day}
                    title={
                      km > 0
                        ? `${new Date(jan1 + day * DAY_MS).toLocaleDateString("en-US", {
                            weekday: "short",
                            month: "short",
                            day: "numeric",
                            timeZone: "UTC",
                          })}: ${km.toFixed(1)} km`
                        : undefined
                    }
                    style={{
                      gridColumn: weekOf(day) - start + 1,
                      gridRow: ((day + offset) % 7) + 2,
                    }}
                    className={`aspect-square ${SQUARE} ${
                      km === undefined
                        ? "bg-edge/20"
                        : km > 0
                          ? `${shadeOf(km)} hover:border-foreground`
                          : "bg-edge/50"
                    }`}
                  />
                );
              })}
          </div>
        ))}
      </div>

      <p className="mt-2 flex flex-wrap items-center justify-end gap-x-3 text-[12px] text-muted">
        <span>km per day:</span>
        {LEVELS.map(({ from, shade }, i) => (
          <span key={from} className="flex items-center gap-1">
            <span aria-hidden="true" className={`size-3 ${shade}`} />
            {i === 0
              ? `<${LEVELS[1].from}`
              : i === LEVELS.length - 1
                ? `${from}+`
                : `${from}-${LEVELS[i + 1].from}`}
          </span>
        ))}
      </p>
    </div>
  );
}
