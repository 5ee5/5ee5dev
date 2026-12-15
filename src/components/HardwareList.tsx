"use client";

import { useEffect, useRef, useState } from "react";
import { hardware } from "@/data/profile";

/**
 * The hardware list. Like the toolkit, each machine's distro and specs appear
 * on hover, on keyboard focus, or on tap (for touch screens, which can't
 * hover). Only one stays open at a time; tapping elsewhere closes it.
 */
export default function HardwareList() {
  const [open, setOpen] = useState<string | null>(null);
  const listRef = useRef<HTMLDListElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (e: PointerEvent) => {
      if (!listRef.current?.contains(e.target as Node)) setOpen(null);
    };
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, [open]);

  return (
    <dl ref={listRef} className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2.5">
      {hardware.map((h) => {
        const isOpen = open === h.label;
        return (
          <div key={h.label} className="contents">
            <dt className="font-semibold text-on-header">{h.kind}</dt>
            <dd className="group relative w-fit">
              <button
                type="button"
                onClick={() => setOpen(isOpen ? null : h.label)}
                aria-expanded={isOpen}
                className="cursor-pointer text-left"
              >
                {h.label}
              </button>
              <span
                className={`pointer-events-none absolute top-full left-0 z-10 mt-1 w-max max-w-[300px] border border-edge bg-raised px-2 py-0.5 text-[13px] text-muted transition-[opacity,translate] group-focus-within:translate-y-0 group-focus-within:opacity-100 group-hover:translate-y-0 group-hover:opacity-100 motion-reduce:transition-none ${
                  isOpen ? "translate-y-0 opacity-100" : "translate-y-1 opacity-0"
                }`}
              >
                <span className="text-accent-text">{h.os}</span>
                {h.specs && ` · ${h.specs.join(" · ")}`}
              </span>
            </dd>
          </div>
        );
      })}
    </dl>
  );
}
