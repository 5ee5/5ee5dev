"use client";

import { useEffect, useState } from "react";
import { BOOT_KEY } from "@/lib/boot";
import { PANIC_EVENT, isTyping, triggerPanic } from "@/lib/panic";

const KONAMI = [
  "ArrowUp",
  "ArrowUp",
  "ArrowDown",
  "ArrowDown",
  "ArrowLeft",
  "ArrowRight",
  "ArrowLeft",
  "ArrowRight",
  "b",
  "a",
];

/** How long the panic stays up before the reboot. */
const PANIC_MS = 2600;

/**
 * Easter egg: the Konami code (or anything else that calls triggerPanic)
 * crashes the site with a kernel panic, then reloads the home page with the
 * boot log armed again.
 */
export default function KernelPanic() {
  const [reason, setReason] = useState<string | null>(null);

  useEffect(() => {
    let progress = 0;
    const onKey = (event: KeyboardEvent) => {
      if (isTyping(event.target)) return;
      const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
      if (key === KONAMI[progress]) {
        progress += 1;
      } else if (key === KONAMI[0]) {
        // A third "up" in a row still leaves two of them entered.
        progress = progress === 2 ? 2 : 1;
      } else {
        progress = 0;
      }
      if (progress === KONAMI.length) {
        progress = 0;
        triggerPanic("Cheat code detected");
      }
    };
    const onPanic = (event: Event) =>
      setReason((event as CustomEvent<string>).detail || "Fatal exception");

    document.addEventListener("keydown", onKey);
    window.addEventListener(PANIC_EVENT, onPanic);
    return () => {
      document.removeEventListener("keydown", onKey);
      window.removeEventListener(PANIC_EVENT, onPanic);
    };
  }, []);

  useEffect(() => {
    if (!reason) return;
    const reboot = setTimeout(() => {
      try {
        sessionStorage.removeItem(BOOT_KEY);
      } catch {}
      // A full load on purpose: only that runs BOOT_GATE and replays the boot.
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      window.location.assign("/");
    }, PANIC_MS);
    return () => clearTimeout(reboot);
  }, [reason]);

  if (!reason) return null;

  const lines = [
    `Kernel panic - not syncing: ${reason}`,
    "CPU: 0 PID: 1 Comm: init Not tainted 6.12-gentoo #1",
    "Hardware name: 5ee5.dev",
    "Call Trace:",
    " <TASK>",
    " visitor_input+0x5e/0xe5",
    " do_something_silly+0x1e/0x30",
    " panic+0x10c/0x2f0",
    " </TASK>",
    `---[ end Kernel panic - not syncing: ${reason} ]---`,
  ];

  return (
    <div
      role="alert"
      className="fixed inset-0 z-[3000] overflow-hidden bg-background p-8 text-[15px] leading-[1.7] whitespace-pre-wrap text-foreground narrow:p-4"
    >
      {lines.map((line, i) => (
        <p key={i}>
          <span className="text-muted">[ 1337.{String(i).padStart(6, "0")}]</span>{" "}
          {line}
        </p>
      ))}
      <p className="mt-4 text-accent-text glow">
        Rebooting<span className="motion-safe:animate-pulse">...</span>
      </p>
    </div>
  );
}
