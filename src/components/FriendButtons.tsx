"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { friends } from "@/data/profile";
import ThemedImage from "@/components/ThemedImage";
import { copyText } from "@/lib/clipboard";
import { buttonImages } from "@/lib/theme-images";
import { DEFAULT_THEME, THEMES } from "@/lib/themes";

/** Every button on offer. Embeds use the stable public/ paths, not the
    hashed build ones, so a copied snippet keeps working after a deploy. */
const BLINKIES = [
  ...THEMES.map(({ name }) => ({
    name,
    path: name === DEFAULT_THEME.name ? "/5ee5.gif" : `/5ee5-${name}.gif`,
  })),
  // The original still button, which older embeds still point at.
  { name: "classic", path: "/5ee5.png" },
];

const embedCode = (path: string) =>
  `<a href="https://5ee5.dev" target="_blank"><img src="https://5ee5.dev${path}" width="88" height="31" alt="5ee5's Blinkie" /></a>`;

const blinkieClass =
  "cursor-pointer transition-[transform,filter] select-none hover:-translate-y-[3px] hover:scale-105 hover:brightness-[1.2]";

/** Wraps a blinkie with a terminal-styled tooltip shown on hover or focus. */
function Tip({ text, children }: { text: string; children: React.ReactNode }) {
  return (
    <span className="group relative inline-flex">
      {children}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-2 -translate-x-1/2 translate-y-1 border border-edge bg-raised px-2 py-0.5 text-[13px] whitespace-nowrap text-accent-text opacity-0 transition-[opacity,translate] group-focus-within:translate-y-0 group-focus-within:opacity-100 group-hover:translate-y-0 group-hover:opacity-100"
      >
        <span className="text-muted">&gt; </span>
        {text}
      </span>
    </span>
  );
}

/**
 * My own 88x31 button. Clicking opens a small menu to pick one of its
 * variants and copy that one's embed snippet for other sites.
 */
function MyBlinkie({ className = "" }: { className?: string }) {
  const [open, setOpen] = useState(false);
  const [picked, setPicked] = useState(BLINKIES[0]);
  const [status, setStatus] = useState<"ok" | "fail" | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      buttonRef.current?.focus();
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  useEffect(() => {
    if (!status) return;
    const reset = setTimeout(() => setStatus(null), status === "ok" ? 2000 : 2500);
    return () => clearTimeout(reset);
  }, [status]);

  const code = embedCode(picked.path);
  const handleCopy = async () => setStatus((await copyText(code)) ? "ok" : "fail");

  return (
    <div ref={rootRef} className="relative inline-flex">
      <Tip text="Me! (click for embed code)">
        <button
          ref={buttonRef}
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-controls="blinkie-menu"
          aria-label="Get my blinkie's embed code"
          className="cursor-pointer"
        >
          <ThemedImage
            images={buttonImages}
            width={88}
            height={31}
            alt=""
            className={`${blinkieClass} ${className}`}
            draggable={false}
            unoptimized
          />
        </button>
      </Tip>

      {open && (
        <div
          id="blinkie-menu"
          className="absolute bottom-[calc(100%+8px)] left-0 z-[1000] grid w-[300px] max-w-[calc(100vw-2rem)] gap-2.5 border border-edge bg-raised p-3 text-[13px] shadow-[0_8px_24px_rgba(0,0,0,0.5)]"
        >
          <p className="text-muted">$ ls ~/blinkies</p>
          <div role="radiogroup" aria-label="Blinkie" className="flex flex-wrap gap-1.5">
            {BLINKIES.map((b) => {
              const on = b.name === picked.name;
              return (
                <button
                  key={b.name}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  title={b.name}
                  onClick={() => {
                    setPicked(b);
                    setStatus(null);
                  }}
                  className={`cursor-pointer border p-0.5 transition-colors ${
                    on ? "border-accent-text" : "border-transparent hover:border-edge"
                  }`}
                >
                  {/* Plain <img>: these are the exact files an embed links to. */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={b.path}
                    width={88}
                    height={31}
                    alt={b.name}
                    loading="lazy"
                    className="block [image-rendering:pixelated]"
                  />
                </button>
              );
            })}
          </div>
          <p>
            <span className="text-muted">selected: </span>
            <span className="text-accent-text">{picked.name}</span>
          </p>
          <code className="block max-h-24 overflow-auto border border-edge bg-surface p-2 text-[12px] break-all text-foreground select-all">
            {code}
          </code>
          <button type="button" onClick={handleCopy} className="btn-github">
            {status === "ok" ? "copied!" : status === "fail" ? "copy failed" : "copy embed code"}
          </button>
          <span role="status" className="sr-only">
            {status === "ok" ? "Copied" : status === "fail" ? "Copy failed" : ""}
          </span>
        </div>
      )}
    </div>
  );
}

/** My copyable button followed by friends' 88x31s; `imgClassName` resizes all. */
export default function FriendButtons({ imgClassName = "" }: { imgClassName?: string }) {
  return (
    <>
      <MyBlinkie className={imgClassName} />
      {friends.map((f) => (
        <Tip key={f.href} text={f.title}>
          <a href={f.href} target="_blank" rel="noopener noreferrer">
            <Image
              src={f.src}
              width={88}
              height={31}
              alt={f.alt}
              className={`${blinkieClass} ${imgClassName}`}
              draggable={false}
              unoptimized
            />
          </a>
        </Tip>
      ))}
    </>
  );
}
