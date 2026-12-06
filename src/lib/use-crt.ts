"use client";

import { useSyncExternalStore } from "react";

/* In memory only, like the rain: it survives client-side navigation and is
   off again after a full load. */
let enabled = false;
const listeners = new Set<() => void>();

export function toggleCrt() {
  enabled = !enabled;
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** Whether the CRT overlay is showing. */
export function useCrt(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => enabled,
    () => false
  );
}
