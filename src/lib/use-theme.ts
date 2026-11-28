"use client";

import { useSyncExternalStore } from "react";
import { favicon } from "./theme-images";
import { DEFAULT_THEME, type Theme } from "./themes";

/* Held in memory only: it survives client-side navigation, since the root
   layout stays mounted, and resets to the default on a full page load. */
let current: Theme = DEFAULT_THEME;
const listeners = new Set<() => void>();

/** Puts a theme on <html>, theme-color and the favicon. */
export function setTheme(theme: Theme) {
  current = theme;
  const root = document.documentElement;
  if (theme === DEFAULT_THEME) root.removeAttribute("data-theme");
  else root.setAttribute("data-theme", theme.name);
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute("content", theme.colors.header);
  for (const link of document.querySelectorAll('link[rel~="icon"]')) {
    link.setAttribute("href", favicon(theme.name));
  }
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** The current theme; the server always renders the default. */
export function useTheme(): Theme {
  return useSyncExternalStore(
    subscribe,
    () => current,
    () => DEFAULT_THEME
  );
}
