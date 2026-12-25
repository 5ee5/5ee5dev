"use client";

import { getWeather, setWeather, useWeather } from "./weather";

export function toggleRain() {
  setWeather(getWeather() === "rain" ? null : "rain");
}

/** Whether the terminal rain overlay is showing. */
export function useRain(): boolean {
  return useWeather() === "rain";
}
