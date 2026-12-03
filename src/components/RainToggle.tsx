"use client";

import { toggleRain, useRain } from "@/lib/use-rain";

/** Turns the terminal rain overlay on and off; lives in the home page footer. */
export default function RainToggle() {
  const on = useRain();

  return (
    <button
      type="button"
      onClick={toggleRain}
      aria-pressed={on}
      aria-label="Terminal rain"
      className="cursor-pointer text-left transition-colors hover:text-foreground"
    >
      [rain:{on ? "on" : "off"}]
    </button>
  );
}
