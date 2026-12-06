"use client";

import { useEffect } from "react";
import { useCrt } from "@/lib/use-crt";

/**
 * Scanlines, a dark vignette and a faint flicker over the whole page, plus a
 * phosphor glow on text via the `crt` class on <html>. Off by default; it
 * never takes clicks.
 */
export default function CrtOverlay() {
  const on = useCrt();

  useEffect(() => {
    document.documentElement.classList.toggle("crt", on);
  }, [on]);

  if (!on) return null;
  return <div aria-hidden className="crt-overlay" />;
}
