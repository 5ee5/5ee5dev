"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { isTyping, triggerPanic } from "@/lib/panic";
import { startBlizzard, toggleSnow } from "@/lib/use-snow";

type Result = {
  out?: string[];
  /** Print the Christmas tree. */
  tree?: boolean;
  /** Path to navigate to. */
  go?: string;
  panic?: string;
  clear?: boolean;
};

const DIRS = ["blog", "projects", "running"];
const LISTING = "blog/  projects/  running/  guestbook.txt";

/** Strips `~/`, `./` and a trailing slash, so `~/blog/` reads as `blog`. */
const tidy = (path: string) => path.replace(/^(~|\.)\//, "").replace(/\/$/, "");

function run(input: string): Result {
  const [cmd, ...args] = input.split(/\s+/);
  const rest = args.join(" ");

  switch (cmd) {
    case "help":
      return {
        out: ["try: ls, cd <dir>, cat <file>, whoami, pwd, uname, date, echo, snow, tree, clear"],
      };
    case "ls":
      return { out: [LISTING] };
    case "pwd":
      return { out: ["/home/e5"] };
    case "whoami":
      return { out: ["visitor"] };
    case "uname":
      return { out: ["Linux 5ee5 6.12-gentoo x86_64 GNU/Linux"] };
    case "date":
      return { out: [new Date().toString()] };
    case "echo":
      return { out: [rest] };
    case "clear":
      return { clear: true };
    case "cd": {
      const dir = tidy(rest);
      if (!dir || dir === "~") return {};
      if (DIRS.includes(dir)) return { go: `/${dir}` };
      if (dir === "guestbook.txt") {
        return { out: ["bash: cd: guestbook.txt: Not a directory"] };
      }
      if (dir.startsWith("..") || dir.startsWith("/")) {
        return { out: [`bash: cd: ${rest}: Permission denied`] };
      }
      return { out: [`bash: cd: ${rest}: No such file or directory`] };
    }
    case "cat": {
      const file = tidy(rest);
      if (!file) return {};
      if (file === "guestbook.txt") return { go: "/guestbook" };
      if (DIRS.includes(file)) return { out: [`cat: ${rest}: Is a directory`] };
      return { out: [`cat: ${rest}: No such file or directory`] };
    }
    case "snow":
      return { out: [toggleSnow() ? "snow: let it snow" : "snow: melted"] };
    case "tree":
      return { tree: true };
    case "sudo":
      // Not in `help`: this one is for the curious.
      if (rest === "snow") {
        startBlizzard();
        return { out: ["snow: blizzard warning, hold on to your hat"] };
      }
      return { go: "/sudo" };
    case "su":
      return { go: "/sudo" };
    case "rm":
      if (!rest) return { out: ["rm: missing operand"] };
      if (/(^|\s)\/\*?(\s|$)/.test(rest) && /-\w*r/i.test(rest)) {
        return rest.includes("--no-preserve-root")
          ? { panic: "Attempted to kill init!" }
          : {
              out: [
                "rm: it is dangerous to operate recursively on '/'",
                "rm: use --no-preserve-root to override this failsafe",
              ],
            };
      }
      return { out: ["rm: cannot remove: Permission denied"] };
    case "emerge":
      return { out: ["emerge: superuser access is required."] };
    case "vim":
    case "vi":
      return { out: ["vim: and how were you planning to get out?"] };
    case "exit":
    case "logout":
      return { out: ["logout", "...but there's nowhere else to go."] };
    default:
      return { out: [`bash: ${cmd}: command not found`] };
  }
}

/** Each `o` is a light. */
const TREE = [
  "     /o\\",
  "    /  o\\",
  "   / o   \\",
  "  /    o  \\",
  " /_o_____o_\\",
  "     |_|",
];
const LIGHTS = ["text-swatch-5", "text-swatch-3", "text-accent-text"];

/** The `tree` command's output. Every other light blinks. */
function ChristmasTree() {
  let light = 0;
  return (
    <>
      <p className="sr-only">A small Christmas tree with a star on top</p>
      <div aria-hidden className="whitespace-pre text-muted">
        <p className="text-foreground glow">{"      *"}</p>
        {TREE.map((line) => (
          <p key={line}>
            {line.split(/(o)/).map((part, i) => {
              if (part !== "o") return part;
              const n = light++;
              return (
                <span
                  key={i}
                  className={`${LIGHTS[n % LIGHTS.length]} ${n % 2 ? "" : "motion-safe:animate-pulse"}`}
                  style={{ animationDelay: `${n * -0.35}s` }}
                >
                  o
                </span>
              );
            })}
          </p>
        ))}
      </div>
    </>
  );
}

const MAX_INPUT = 60;
/** How long a reply stays up once nothing is being typed. */
const LINGER_MS = 8000;

/**
 * Easter egg for the home page: there is no input box, but typing a shell
 * command and pressing Enter gets an answer in a small terminal at the bottom
 * of the screen. Esc dismisses it.
 */
export default function TypedCommands() {
  const router = useRouter();
  const [input, setInput] = useState("");
  const [last, setLast] = useState<{
    cmd: string;
    out: string[];
    tree?: boolean;
  } | null>(null);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      if (isTyping(event.target)) return;

      if (event.key === "Escape") {
        setInput("");
        setLast(null);
      } else if (event.key === "Backspace") {
        if (!input) return;
        event.preventDefault();
        setInput(input.slice(0, -1));
      } else if (event.key === "Enter") {
        const cmd = input.trim();
        if (!cmd) return;
        // Don't also activate whatever link or button has focus.
        event.preventDefault();
        setInput("");
        const result = run(cmd);
        if (result.panic) triggerPanic(result.panic);
        if (result.go) router.push(result.go);
        setLast(
          result.clear ? null : { cmd, out: result.out ?? [], tree: result.tree }
        );
      } else if (event.key.length === 1) {
        // A space on its own still scrolls the page or presses a button.
        if (event.key === " " && !input) return;
        event.preventDefault();
        if (input.length < MAX_INPUT) setInput(input + event.key);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [input, router]);

  useEffect(() => {
    if (!last || input) return;
    const hide = setTimeout(() => setLast(null), LINGER_MS);
    return () => clearTimeout(hide);
  }, [last, input]);

  if (!input && !last) return null;
  return (
    <div
      aria-live="polite"
      className="card fixed bottom-12 left-4 z-40 max-w-[min(560px,calc(100vw-2rem))] px-3.5 py-2.5 text-[13px] break-words whitespace-pre-wrap shadow-[0_0_24px_rgb(0_0_0/0.6)]"
    >
      {last && (
        <>
          <p className="text-muted">visitor@5ee5 ~ $ {last.cmd}</p>
          {last.out.map((line, i) => (
            <p key={i}>{line}</p>
          ))}
          {last.tree && <ChristmasTree />}
        </>
      )}
      <p>
        <span className="text-muted">visitor@5ee5 ~ $ </span>
        <span className="text-accent-text">{input}</span>
        <span aria-hidden className="motion-safe:animate-pulse">
          _
        </span>
      </p>
    </div>
  );
}
