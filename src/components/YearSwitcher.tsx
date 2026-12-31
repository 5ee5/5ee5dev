"use client";

import { useState, type ReactNode } from "react";

/**
 * The running page's race log, one calendar year at a time. `years` is newest
 * first and starts on the newest. Each year is rendered on the server and
 * passed in, so switching only swaps what's shown. With a single year there's
 * nothing to pick, so the buttons stay hidden.
 */
export default function YearSwitcher({
  years,
}: {
  years: { year: number; content: ReactNode }[];
}) {
  const [picked, setPicked] = useState<number | null>(null);
  const active = years.find((y) => y.year === picked) ?? years[0];

  return (
    <section className="card p-6 max-sm:p-4">
      <h2 className="prompt">$ grep race ~/runs/{active.year}.log</h2>
      {years.length > 1 && (
        <div className="mb-4 flex flex-wrap gap-[0.4rem]" role="group" aria-label="Year">
          {years.map(({ year }) => {
            const on = year === active.year;
            return (
              <button
                key={year}
                type="button"
                aria-pressed={on}
                onClick={() => setPicked(year)}
                className={`tag cursor-pointer transition-colors hover:border-accent-text hover:text-accent-text ${
                  on ? "border-accent-text text-accent-text" : ""
                }`}
              >
                {year}
              </button>
            );
          })}
        </div>
      )}
      {active.content}
    </section>
  );
}
