"use client";

import { getWeather, setWeather, useWeather, type Weather } from "./weather";

const BLIZZARD_MS = 10_000;

const isSnow = (weather: Weather) => weather === "snow" || weather === "blizzard";

/** Returns whether it is snowing afterwards. */
export function toggleSnow(): boolean {
  const on = !isSnow(getWeather());
  setWeather(on ? "snow" : null);
  return on;
}

let calm: ReturnType<typeof setTimeout> | undefined;

/** Ten seconds of heavy snow, then back to the normal kind. */
export function startBlizzard() {
  clearTimeout(calm);
  setWeather("blizzard");
  calm = setTimeout(() => {
    // Snow may have been turned off in the meantime.
    if (isBlizzard()) setWeather("snow");
  }, BLIZZARD_MS);
}

export function isBlizzard(): boolean {
  return getWeather() === "blizzard";
}

/** Whether the snow overlay is showing. */
export function useSnow(): boolean {
  return isSnow(useWeather());
}
