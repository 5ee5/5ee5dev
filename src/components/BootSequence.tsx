"use client";

import { useEffect, useState } from "react";
import { BOOT_KEY } from "@/lib/boot";

const LINES = [
  "5ee5 boot v6.12-gentoo",
  "[  OK  ] Mounted /home/e5.",
  "[  OK  ] Started phosphor.service.",
  "[  OK  ] Reached target network-online.",
  "[  OK  ] Started 5ee5.service.",
  "5ee5 login: e5",
];

/** How long until the hero's typing animation has finished under the boot. */
const SETTLE_MS = 2600;

/**
 * A fake boot log on the first home-page visit of a session. The lines and
 * fade-out are pure CSS, so it plays before hydration; any click or key
 * skips it. The `booting` gate is BOOT_GATE, inlined in the root layout.
 */
export default function BootSequence() {
  const [done, setDone] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    if (!root.classList.contains("booting")) return;
    try {
      sessionStorage.setItem(BOOT_KEY, "1");
    } catch {}

    const skip = () => setDone(true);
    window.addEventListener("pointerdown", skip, { once: true });
    window.addEventListener("keydown", skip, { once: true });
    // Dropping the class later keeps a client-side return to / from replaying
    // it; by then every animation it delays has finished.
    const settle = setTimeout(() => {
      root.classList.remove("booting");
      setDone(true);
    }, SETTLE_MS);

    return () => {
      clearTimeout(settle);
      window.removeEventListener("pointerdown", skip);
      window.removeEventListener("keydown", skip);
    };
  }, []);

  if (done) return null;
  return (
    <div aria-hidden className="boot">
      {LINES.map((line, i) => (
        <p key={line} style={{ animationDelay: `${0.1 + i * 0.12}s` }}>
          {line.startsWith("[  OK  ]") ? (
            <>
              [ <span className="text-accent-text glow"> OK </span> ]
              {line.slice(8)}
            </>
          ) : (
            line
          )}
        </p>
      ))}
    </div>
  );
}
