"use client";

import { useSyncExternalStore } from "react";

export type Weather = "rain" | "snow" | "blizzard" | null;

/* Rain and snow share this one value, so they can never run together. Held in
   memory only, like the theme: it survives client-side navigation, since the
   root layout stays mounted, and is back to the default after a full load.
   Undefined until the browser first reads it. */
let current: Weather | undefined;
const listeners = new Set<() => void>();

/** 20 December to 6 January, in the visitor's local time. */
function isSnowSeason(date: Date) {
  const month = date.getMonth();
  const day = date.getDate();
  return (month === 11 && day >= 20) || (month === 0 && day <= 6);
}

/** Nothing for people who asked for less motion; the toggles still work. */
function defaultWeather(): Weather {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return null;
  return isSnowSeason(new Date()) ? "snow" : "rain";
}

export function getWeather(): Weather {
  if (current === undefined) current = defaultWeather();
  return current;
}

export function setWeather(weather: Weather) {
  if (weather === getWeather()) return;
  current = weather;
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** What is falling. The server can't know the visitor's date, so it renders
    clear skies and the browser fills in the default once it hydrates. */
export function useWeather(): Weather {
  return useSyncExternalStore(subscribe, getWeather, () => null);
}
