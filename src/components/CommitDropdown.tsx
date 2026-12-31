"use client";

import { useState, useEffect, useRef } from "react";
import { formatRelativeTime } from "@/lib/time";

export type CommitInfo = {
  message: string;
  date: string | null;
  url: string;
};

export type CommitStats = {
  today: number;
  year: number;
  yearLabel: string;
};

const commits = (n: number) => `${n} commit${n === 1 ? "" : "s"}`;

export default function CommitDropdown({
  commit,
  stats = null,
}: {
  commit: CommitInfo | null;
  stats?: CommitStats | null;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    }

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      document.addEventListener("keydown", handleKeyDown);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  const commitMessage = commit ? commit.message.split("\n")[0] : "";

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        className="cursor-pointer border border-edge bg-transparent px-3 py-1.5 text-sm whitespace-nowrap text-accent-text transition-colors hover:bg-raised hover:text-foreground focus-visible:bg-raised focus-visible:text-foreground max-sm:px-1.5"
        aria-label="git log -1"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
      >
        git<span className="max-sm:hidden"> log -1 </span>▾
      </button>

      {isOpen && (
        <div className="absolute top-[calc(100%+8px)] right-0 z-[1000] max-w-[320px] min-w-[260px] border border-edge bg-raised p-2.5 text-left break-words shadow-[0_8px_24px_rgba(0,0,0,0.5)]">
          {!commit && (
            <small className="text-xs text-muted">No commit found</small>
          )}

          {commit && (
            <a
              href={commit.url}
              target="_blank"
              rel="noreferrer"
              title={commit.message}
              className="block px-2.5 py-2 text-[13px] text-foreground transition-colors duration-150 hover:bg-surface"
            >
              <span className="mb-1 inline-block leading-[1.4] font-semibold">
                {commitMessage}
              </span>
              <br />
              <small className="text-xs text-muted">
                {formatRelativeTime(commit.date)} (
                {commit.date
                  ? new Date(commit.date).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })
                  : ""}
                )
              </small>
            </a>
          )}

          {stats && (
            <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 border-t border-edge px-2.5 pt-2 text-xs">
              <dt className="col-span-2 mb-0.5 text-muted">~/5ee5dev</dt>
              <dt className="text-muted">today</dt>
              <dd className="text-accent-text">{commits(stats.today)}</dd>
              <dt className="text-muted">{stats.yearLabel}</dt>
              <dd className="text-accent-text">{commits(stats.year)}</dd>
            </dl>
          )}
        </div>
      )}
    </div>
  );
}
