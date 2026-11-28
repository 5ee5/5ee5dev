"use client";

import { DEFAULT_THEME, THEMES } from "@/lib/themes";
import { setTheme, useTheme } from "@/lib/use-theme";

const SWATCHES = ["bg-swatch-1", "bg-swatch-2", "bg-swatch-3", "bg-swatch-4", "bg-swatch-5"];

/** Easter egg: click the fastfetch colour blocks to switch the site's theme. */
export default function PaletteBlocks() {
  const theme = useTheme();
  const next = THEMES[(THEMES.indexOf(theme) + 1) % THEMES.length];

  return (
    <div className="mt-5 flex items-center gap-3">
      <button
        type="button"
        onClick={() => setTheme(next)}
        aria-label={`Change theme to ${next.name}`}
        className="flex cursor-pointer gap-1.5"
      >
        {/* Coloured by the theme's CSS variables, so a saved theme shows
            correctly from the first paint. */}
        {SWATCHES.map((swatch) => (
          <span
            key={swatch}
            aria-hidden="true"
            className={`h-3.5 w-[22px] transition-colors duration-300 motion-reduce:transition-none ${swatch}`}
          />
        ))}
      </button>
      {/* Stays empty on the default theme, so the usual view is unchanged. */}
      <span role="status" className="text-[13px] text-muted">
        {theme === DEFAULT_THEME ? "" : theme.name}
      </span>
    </div>
  );
}
