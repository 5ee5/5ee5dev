"use client";

import { useEffect, useRef, useState } from "react";
import { toggleCrt, useCrt } from "@/lib/use-crt";
import { toggleRain, useRain } from "@/lib/use-rain";
import { toggleSnow, useSnow } from "@/lib/use-snow";

/**
 * The home page footer's visual effects, terminal rain, snow and the CRT
 * overlay, folded into one small menu that opens upward. Rain and snow turn
 * each other off. Esc or a click elsewhere closes it.
 */
export default function EffectsMenu() {
  const rain = useRain();
  const snow = useSnow();
  const crt = useCrt();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      buttonRef.current?.focus();
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const effects = [
    { name: "rain", on: rain, toggle: toggleRain, label: "Terminal rain" },
    { name: "snow", on: snow, toggle: toggleSnow, label: "Snow" },
    { name: "crt", on: crt, toggle: toggleCrt, label: "CRT effect" },
  ];

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls="fx-menu"
        aria-label="Visual effects"
        className="cursor-pointer text-left transition-colors hover:text-foreground"
      >
        [fx {open ? "▾" : "▴"}]
      </button>

      {open && (
        <div
          id="fx-menu"
          className="absolute bottom-[calc(100%+8px)] left-0 z-[1000] grid min-w-[140px] border border-edge bg-raised p-1.5 shadow-[0_8px_24px_rgba(0,0,0,0.5)]"
        >
          {effects.map((fx) => (
            <button
              key={fx.name}
              type="button"
              onClick={fx.toggle}
              aria-pressed={fx.on}
              aria-label={fx.label}
              className="flex cursor-pointer gap-2 px-2 py-1 text-left transition-colors hover:bg-surface hover:text-foreground"
            >
              <span className={fx.on ? "text-accent-text" : ""}>
                [{fx.on ? "x" : " "}]
              </span>
              {fx.name}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
