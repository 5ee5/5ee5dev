"use client";

import { useEffect, useRef } from "react";
import { setRain, useRain } from "@/lib/use-rain";
import { useTheme } from "@/lib/use-theme";

const GLYPHS =
  "ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄﾅﾆﾇﾈﾉﾊﾋﾌﾍﾎﾏﾐﾑﾒﾓﾔﾕﾖﾗﾘﾙﾚﾛﾜﾝ0123456789abcdef5ee5";
const FONT_SIZE = 16;
const FRAME_MS = 50; // ~20 fps
const FADE = 0.08; // how much of the old frame is erased each tick

/** A faint matrix-style rain over the whole page. It never takes clicks, and
    sits at low opacity so the content underneath stays readable. */
export default function TerminalRain() {
  const on = useRain();
  const theme = useTheme();
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Starts off for people who asked for less motion; the toggle still works.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setRain(false);
    }
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const styles = getComputedStyle(document.documentElement);
    const color = styles.getPropertyValue("--color-accent-text").trim();
    const head = styles.getPropertyValue("--color-foreground").trim();
    const family = styles.getPropertyValue("--font-jetbrains").trim() || "monospace";

    let drops: number[] = [];
    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.font = `${FONT_SIZE}px ${family}`;
      const columns = Math.ceil(window.innerWidth / FONT_SIZE);
      const rows = window.innerHeight / FONT_SIZE;
      drops = Array.from({ length: columns }, (_, i) =>
        drops[i] ?? -Math.random() * rows
      );
    };
    resize();

    let frame = 0;
    let last = 0;
    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      if (now - last < FRAME_MS) return;
      last = now;

      ctx.globalCompositeOperation = "destination-out";
      ctx.fillStyle = `rgba(0,0,0,${FADE})`;
      ctx.fillRect(0, 0, window.innerWidth, window.innerHeight);
      ctx.globalCompositeOperation = "source-over";

      const rows = window.innerHeight / FONT_SIZE;
      for (let i = 0; i < drops.length; i++) {
        const y = drops[i] * FONT_SIZE;
        if (y >= 0) {
          const glyph = GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
          // Repaint the previous head in the trail colour, then the new head.
          ctx.fillStyle = color;
          ctx.fillText(glyph, i * FONT_SIZE, y - FONT_SIZE);
          ctx.fillStyle = head;
          ctx.fillText(glyph, i * FONT_SIZE, y);
        }
        if (drops[i] > rows && Math.random() > 0.975) drops[i] = 0;
        else drops[i] += 1;
      }
    };

    const start = () => {
      if (!frame) frame = requestAnimationFrame(tick);
    };
    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
    };
    const onVisibility = () => (document.hidden ? stop() : start());

    if (!document.hidden) start();
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      stop();
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVisibility);
    };
    // The theme is a dependency so a switch re-reads the colours.
  }, [on, theme]);

  if (!on) return null;
  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className="pointer-events-none fixed inset-0 z-40 h-screen w-screen opacity-20"
    />
  );
}
