"use client";

import { useTheme } from "@/lib/use-theme";

/** The ring-amajig and Loopback webring widgets, coloured to match the theme. */
export default function Webring({ className = "" }: { className?: string }) {
  // The widgets take colours in their URLs, so a theme change reloads them.
  const { colors } = useTheme();
  const fg = colors["accent-text"].slice(1);
  const bg = colors.surface.slice(1);

  return (
    <div className={`w-full max-w-[400px] ${className}`}>
      <div className="h-[110px]">
        <iframe
          src={`https://ring.pre1ude.dev/ring?url=https://5ee5.dev/&fgcolor=${fg.toUpperCase()}&bgcolor=${bg.toUpperCase()}`}
          width="230"
          height="100"
          title="ring-amajig webring"
          className="mx-auto block h-[100px] w-2/3 origin-top scale-110"
        />
      </div>
      <iframe
        src={`https://ring.5ee5.dev/embed?url=https://5ee5.dev&fgcolor=${fg}&bgcolor=${bg}`}
        width="280"
        height="88"
        title="Loopback webring"
        className="mx-auto mt-2 block h-[88px] w-full max-w-[280px] border-0"
      />
    </div>
  );
}
