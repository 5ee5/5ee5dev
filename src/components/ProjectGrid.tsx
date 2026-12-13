"use client";

import { useState, type ReactNode } from "react";

type Item = { slug: string; tech: string[]; card: ReactNode };

/**
 * The projects grid with a row of tech filters above it, shown as a
 * `ls | grep` pipeline. Cards are rendered on the server and passed in, so
 * filtering only hides them. `trailing` (the all-repositories card) is always
 * shown last.
 */
export default function ProjectGrid({
  items,
  filters,
  trailing,
}: {
  items: Item[];
  filters: string[];
  trailing: ReactNode;
}) {
  const [active, setActive] = useState<string | null>(null);
  const shown = active
    ? items.filter((item) => item.tech.includes(active))
    : items;

  return (
    <>
      <div className="grid gap-2">
        <p className="text-muted" aria-live="polite">
          $ ls ~/projects
          {active && (
            <>
              {" "}
              | grep -i <span className="text-accent-text">{active.toLowerCase()}</span>
            </>
          )}
          <span className="ml-3 text-[13px]">
            # {shown.length} {shown.length === 1 ? "match" : "matches"}
          </span>
        </p>
        <div className="flex flex-wrap gap-[0.4rem]" role="group" aria-label="Filter by tech">
          {[null, ...filters].map((tech) => {
            const on = active === tech;
            return (
              <button
                key={tech ?? "all"}
                type="button"
                aria-pressed={on}
                onClick={() => setActive(on ? null : tech)}
                className={`tag cursor-pointer transition-colors hover:border-accent-text hover:text-accent-text ${
                  on ? "border-accent-text text-accent-text" : ""
                }`}
              >
                {tech ?? "*"}
              </button>
            );
          })}
        </div>
      </div>

      <section className="grid grid-cols-[repeat(auto-fill,minmax(300px,1fr))] gap-5">
        {shown.map((item) => (
          <div key={item.slug}>{item.card}</div>
        ))}
        {trailing}
      </section>
    </>
  );
}
