"use client";

import { useSyncExternalStore } from "react";
import { favicon } from "./theme-images";
import { DEFAULT_THEME, STORAGE_KEY, getTheme, type Theme } from "./themes";

const EVENT = "themechange";

function saved(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

/** Puts a theme on <html>, theme-color and the favicon, without saving it. */
function paint(theme: Theme) {
  const root = document.documentElement;
  if (theme === DEFAULT_THEME) root.removeAttribute("data-theme");
  else root.setAttribute("data-theme", theme.name);
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute("content", theme.colors.header);
  for (const link of document.querySelectorAll('link[rel~="icon"]')) {
    link.setAttribute("href", favicon(theme.name));
  }
}

/** Switches to a theme and remembers it for later visits. */
export function setTheme(theme: Theme) {
  try {
    if (theme === DEFAULT_THEME) localStorage.removeItem(STORAGE_KEY);
    else localStorage.setItem(STORAGE_KEY, theme.name);
  } catch {}
  paint(theme);
  window.dispatchEvent(new Event(EVENT));
}

/** Re-applies the saved theme. Strict Mode's dev remount strips the attribute. */
export function restoreTheme() {
  paint(getTheme(saved()));
}

function subscribe(onChange: () => void) {
  // "storage" fires when another tab changes the theme.
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) {
      restoreTheme();
      onChange();
    }
  };
  window.addEventListener(EVENT, onChange);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(EVENT, onChange);
    window.removeEventListener("storage", onStorage);
  };
}

/**
 * The current theme. The server, and hydration, see the default; the saved one
 * takes over straight after, so nothing mismatches.
 */
export function useTheme(): Theme {
  return useSyncExternalStore(
    subscribe,
    () => getTheme(saved()),
    () => DEFAULT_THEME
  );
}
