"use client";

import { useEffect, useRef } from "react";
import { isBlizzard, useSnow } from "@/lib/use-snow";
import { useTheme } from "@/lib/use-theme";

/** Far to near. Speed and sway are in px per second. */
const DEPTHS = [
  { glyphs: "·.", size: 12, speed: 24, sway: 6, alpha: 0.3, color: "--color-muted" },
  { glyphs: "·+*", size: 16, speed: 40, sway: 10, alpha: 0.4, color: "--color-on-header" },
  { glyphs: "*+", size: 23, speed: 62, sway: 16, alpha: 0.5, color: "--color-foreground" },
];
const FRAME_MS = 30; // ~30 fps
const AREA_PER_FLAKE = 11_000; // px² of window for each flake
const MAX_FLAKES = 110;
const EDGE = 24; // how far past a side a flake goes before it wraps

/* The drift stays inside the footer's 12px bottom padding, so it never
   reaches the text there. */
const DRIFT_MAX = 11;
const DRIFT_STEP = 6; // px between height samples
const DRIFT_REACH = 4; // samples to each side that a landing flake adds to
const DRIFT_ALPHA = 0.2; // low enough to read text scrolled behind it

const GUST_RADIUS = 150;
const GUST_MIN = 0.7; // pointer speed, in px per ms, that counts as quick
const GUST_MAX = 320; // px per second

const BLIZZARD_FLAKES = 3; // times the usual number
const BLIZZARD_WIND = 280; // px per second

type Flake = {
  depth: number;
  glyph: string;
  x: number;
  y: number;
  phase: number;
  /** Added by a blizzard: it keeps that speed until it lands. */
  hurried: boolean;
  /** Push from the pointer, in px per second; it fades out. */
  pushX: number;
  pushY: number;
};

function spawn(width: number, height: number): Flake {
  const depth = Math.floor(Math.random() * DEPTHS.length);
  const { glyphs } = DEPTHS[depth];
  return {
    depth,
    glyph: glyphs[Math.floor(Math.random() * glyphs.length)],
    x: Math.random() * width,
    y: -Math.random() * height,
    phase: Math.random() * Math.PI * 2,
    hurried: false,
    pushX: 0,
    pushY: 0,
  };
}

const clampGust = (v: number) => Math.max(-GUST_MAX, Math.min(GUST_MAX, v));

/** Gentle snow over the whole page, made of text glyphs, that settles into a
    low drift along the bottom of the window. It never takes clicks, and stays
    faint so the content underneath is readable. */
export default function TerminalSnow() {
  const on = useSnow();
  const theme = useTheme();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const colorsRef = useRef({ depths: [] as string[], drift: "" });

  // Apart from the effect below, so a theme switch keeps the drift.
  useEffect(() => {
    const styles = getComputedStyle(document.documentElement);
    const read = (name: string) => styles.getPropertyValue(name).trim();
    colorsRef.current = {
      depths: DEPTHS.map((d) => read(d.color)),
      drift: read("--color-foreground"),
    };
  }, [theme]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const family =
      getComputedStyle(document.documentElement)
        .getPropertyValue("--font-jetbrains")
        .trim() || "monospace";
    const fonts = DEPTHS.map((d) => `${d.size}px ${family}`);

    let width = 0;
    let height = 0;
    let usual = 0; // flakes outside a blizzard
    let flakes: Flake[] = [];
    let drift: number[] = [];
    // Two slow waves cap the drift at a different height along the window.
    const seed = Math.random() * 100;
    const driftCap = (i: number) =>
      DRIFT_MAX * (0.65 + 0.2 * Math.sin(seed + i * 0.11) + 0.15 * Math.sin(seed + i * 0.29));

    // Phones resize as their toolbar slides away, so keep what has fallen.
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2); // 3x costs phones too much
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.textAlign = "center";
      usual = Math.min(MAX_FLAKES, Math.round((width * height) / AREA_PER_FLAKE));
      drift = Array.from(
        { length: Math.ceil(width / DRIFT_STEP) + 1 },
        (_, i) => drift[i] ?? 0
      );
    };
    resize();
    flakes = Array.from({ length: usual }, () => spawn(width, height));

    const settle = (at: number) => {
      for (let i = at - DRIFT_REACH; i <= at + DRIFT_REACH; i++) {
        if (i < 0 || i >= drift.length) continue;
        const share = 1 - Math.abs(i - at) / (DRIFT_REACH + 1);
        // Slows down as it fills, so it never quite reaches the cap.
        drift[i] += share * Math.max(0, 1 - drift[i] / driftCap(i));
      }
    };

    let storm = 0; // eases between 0, calm, and 1, a full blizzard
    const move = (dt: number) => {
      const blizzard = isBlizzard();
      storm += ((blizzard ? 1 : 0) - storm) * Math.min(1, dt * 1.5);
      const target = blizzard ? usual * BLIZZARD_FLAKES : usual;
      for (let n = Math.ceil(dt * 120); n > 0 && flakes.length < target; n--) {
        flakes.push({ ...spawn(width, height * 0.2), hurried: blizzard });
      }

      const fade = Math.exp(-dt * 2.5);
      let extra = flakes.length - target;
      flakes = flakes.filter((f) => {
        const { speed, sway } = DEPTHS[f.depth];
        f.phase += dt * 1.2;
        f.x += (Math.cos(f.phase) * sway + f.pushX + storm * BLIZZARD_WIND) * dt;
        f.y += (speed * (1 + (f.hurried ? 1 : storm) * 3) + f.pushY) * dt;
        f.pushX *= fade;
        f.pushY *= fade;
        if (f.x < -EDGE) f.x += width + EDGE * 2;
        else if (f.x > width + EDGE) f.x -= width + EDGE * 2;

        const at = Math.round(f.x / DRIFT_STEP);
        if (f.y < height - (drift[at] ?? 0)) return true;
        settle(at);
        // After a blizzard, the extra flakes land and don't come back.
        if (extra > 0) {
          extra--;
          return false;
        }
        const hurried = f.hurried && blizzard;
        Object.assign(f, spawn(width, height * 0.1), { hurried });
        return true;
      });
    };

    const draw = () => {
      const colors = colorsRef.current;
      ctx.clearRect(0, 0, width, height);
      DEPTHS.forEach((d, depth) => {
        ctx.font = fonts[depth];
        ctx.fillStyle = colors.depths[depth];
        ctx.globalAlpha = d.alpha;
        for (const f of flakes) {
          if (f.depth === depth) ctx.fillText(f.glyph, f.x, f.y);
        }
      });

      ctx.globalAlpha = DRIFT_ALPHA;
      ctx.fillStyle = colors.drift;
      ctx.beginPath();
      ctx.moveTo(0, height);
      drift.forEach((h, i) => ctx.lineTo(i * DRIFT_STEP, height - h));
      ctx.lineTo((drift.length - 1) * DRIFT_STEP, height);
      ctx.fill();
    };

    let frame = 0;
    let last = 0;
    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      if (now - last < FRAME_MS) return;
      // Capped, so coming back to the tab doesn't jump everything ahead.
      const dt = Math.min(now - last, 100) / 1000;
      last = now;
      move(dt);
      draw();
    };

    // A quick mouse stirs up the flakes around it.
    let pointer = { x: 0, y: 0, time: 0 };
    const onPointer = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const { clientX: x, clientY: y, timeStamp: time } = event;
      const elapsed = time - pointer.time;
      const vx = (x - pointer.x) / elapsed;
      const vy = (y - pointer.y) / elapsed;
      pointer = { x, y, time };
      if (elapsed <= 0 || elapsed > 100 || Math.hypot(vx, vy) < GUST_MIN) return;
      for (const f of flakes) {
        const near = 1 - Math.hypot(f.x - x, f.y - y) / GUST_RADIUS;
        if (near <= 0) continue;
        f.pushX = clampGust(f.pushX + vx * near * 60);
        f.pushY = clampGust(f.pushY + vy * near * 60);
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
    window.addEventListener("pointermove", onPointer, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      stop();
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointer);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [on]);

  if (!on) return null;
  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      // dvh, unlike vh, ends above a phone's toolbar, where the drift shows.
      className="pointer-events-none fixed inset-0 z-40 h-dvh w-full"
    />
  );
}
