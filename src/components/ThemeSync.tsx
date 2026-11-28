"use client";

import { useLayoutEffect } from "react";
import { restoreTheme } from "@/lib/use-theme";

/* The inline script in layout.tsx sets the theme before the first paint. This
   puts it back after React's dev remount, which clears attributes on <html>
   that it didn't render, and syncs theme-color if the meta tag came later. */
export default function ThemeSync() {
  useLayoutEffect(() => {
    restoreTheme();
  }, []);

  return null;
}
