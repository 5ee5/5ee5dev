"use client";

import { useTheme } from "@/lib/use-theme";

/**
 * The ring-amajig and Loopback webring widgets, coloured to match the theme.
 * Side by side, or stacked on phones.
 */
export default function Webring() {
  // The widgets take colours in their URLs, so a theme change reloads them.
  const { colors } = useTheme();
  const fg = colors["accent-text"].slice(1);
  const bg = colors.surface.slice(1);

  return (
    <div className="flex items-center justify-evenly max-sm:flex-col max-sm:gap-4">
      {/* Both widgets have empty space above and below, so they're centred in
          shorter boxes and let it overflow. */}
      <div className="flex h-[72px] shrink-0 items-center">
        <iframe
          src={`https://ring.pre1ude.dev/ring?url=https://5ee5.dev/&fgcolor=${fg.toUpperCase()}&bgcolor=${bg.toUpperCase()}`}
          width="230"
          height="100"
          title="ring-amajig webring"
          className="block h-[100px] w-[210px] shrink-0 scale-95"
        />
      </div>
      <div className="flex h-[72px] w-full max-w-[280px] min-w-0 items-center">
        <iframe
          src={`https://ring.5ee5.dev/embed?url=https://5ee5.dev&fgcolor=${fg}&bgcolor=${bg}`}
          width="280"
          height="88"
          title="Loopback webring"
          className="block h-[88px] w-full shrink-0 scale-90 border-0"
        />
      </div>
    </div>
  );
}
