"use client";

import { useSyncExternalStore } from "react";

/* Held in memory only, like the theme: it survives client-side navigation,
   since the root layout stays mounted, and is back on after a full load. */
let enabled = true;
const listeners = new Set<() => void>();

export function setRain(on: boolean) {
  if (on === enabled) return;
  enabled = on;
  for (const listener of listeners) listener();
}

export function toggleRain() {
  setRain(!enabled);
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** Whether the terminal rain overlay is showing. */
export function useRain(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => enabled,
    () => true
  );
}
