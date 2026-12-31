"use client";

import { useEffect, useRef, useState } from "react";
import { tools } from "@/data/profile";

/**
 * The toolkit list. Easter egg: each tool's Gentoo USE flags appear on hover,
 * on keyboard focus, or on tap (for touch screens, which can't hover). Only
 * one stays open at a time; tapping elsewhere closes it.
 */
export default function ToolList() {
  const [open, setOpen] = useState<string | null>(null);
  const listRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (e: PointerEvent) => {
      if (!listRef.current?.contains(e.target as Node)) setOpen(null);
    };
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, [open]);

  return (
    <ul ref={listRef} className="grid gap-4 narrow:gap-2">
      {tools.map((tool) => {
        const isOpen = open === tool.name;
        return (
          <li key={tool.name} className="group relative w-fit">
            <button
              type="button"
              onClick={() => setOpen(isOpen ? null : tool.name)}
              aria-expanded={isOpen}
              className="cursor-pointer text-left"
            >
              /usr/bin/{tool.name.toLowerCase()}
            </button>
            <span
              className={`pointer-events-none absolute top-full left-0 z-10 mt-1 w-max max-w-[300px] border border-edge bg-raised px-2 py-0.5 text-[13px] text-accent-text transition-[opacity,translate] group-focus-within:translate-y-0 group-focus-within:opacity-100 group-hover:translate-y-0 group-hover:opacity-100 motion-reduce:transition-none ${
                isOpen ? "translate-y-0 opacity-100" : "translate-y-1 opacity-0"
              }`}
            >
              USE=&quot;{tool.use}&quot;
            </span>
          </li>
        );
      })}
    </ul>
  );
}
