"use client";

import { useState } from "react";
import Image from "next/image";
import { friends } from "@/data/profile";
import ThemedImage from "@/components/ThemedImage";
import { copyText } from "@/lib/clipboard";
import { buttonImages } from "@/lib/theme-images";
import { useTheme } from "@/lib/use-theme";

/** The embed snippet, using the button in the theme the visitor is viewing. */
const blinkieEmbed = (src: string) =>
  `<a href="https://5ee5.dev" target="_blank"><img src="https://5ee5.dev${src}" width="88" height="31" alt="5ee5's Blinkie" /></a>`;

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

/** My own 88x31 button; clicking copies the embed snippet for other sites. */
function MyBlinkie({ className = "" }: { className?: string }) {
  const [status, setStatus] = useState<"ok" | "fail" | null>(null);
  const theme = useTheme();

  const handleCopy = async () => {
    const ok = await copyText(blinkieEmbed(buttonImages[theme.name].src));
    setStatus(ok ? "ok" : "fail");
    setTimeout(() => setStatus(null), ok ? 3000 : 2500);
  };

  const message = status === "ok" ? "Copied!" : "Copy failed";

  return (
    <Tip text="Me! (click to copy)">
      {/* A real button so keyboard users can copy too, and it stays mounted
          while showing the result so focus isn't lost. */}
      <button
        type="button"
        onClick={handleCopy}
        aria-label="Copy my blinkie's embed code"
        className="cursor-pointer"
      >
        {!status ? (
          <ThemedImage
            images={buttonImages}
            width={88}
            height={31}
            alt=""
            className={`${blinkieClass} ${className}`}
            draggable={false}
            unoptimized
          />
        ) : (
          <span className="my-[0.95rem] block text-[0.95rem] font-bold text-accent-text">
            {message}
          </span>
        )}
      </button>
      <span role="status" className="sr-only">
        {status ? message : ""}
      </span>
    </Tip>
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
