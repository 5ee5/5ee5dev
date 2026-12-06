"use client";

import { toggleCrt, useCrt } from "@/lib/use-crt";

/** Turns the CRT overlay on and off; lives in the home page footer. */
export default function CrtToggle() {
  const on = useCrt();

  return (
    <button
      type="button"
      onClick={toggleCrt}
      aria-pressed={on}
      aria-label="CRT effect"
      className="cursor-pointer text-left transition-colors hover:text-foreground"
    >
      [crt:{on ? "on" : "off"}]
    </button>
  );
}
