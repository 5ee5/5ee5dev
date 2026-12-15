/** Home-page content. */

export const roles = ["Developer", "Linux Enthusiast", "Runner"];

/** `use` is the joke: what each tool's Gentoo USE line might look like. */
export const tools = [
  { name: "Next.js", use: "app-router ssr -pages" },
  { name: "TypeScript", use: "strict noImplicitAny -any" },
  { name: "CSS", use: "flexbox grid -important" },
  { name: "Tailwind", use: "jit dark-mode -inline-styles" },
  { name: "Python", use: "ensurepip ncurses readline sqlite ssl -tk" },
  { name: "Linux", use: "symlink experimental -build -systemd" },
  { name: "Git", use: "curl pcre perl -gtk" },
];

/** `specs` is optional: leave it out when there's nothing worth listing. */
export const hardware: { kind: string; label: string; os: string; specs?: string[] }[] = [
  { kind: "laptop", label: "Lenovo Ideapad Gaming 3", os: "Omarchy", specs: ["R5 5600H", "RTX 3050", "16G"] },
  { kind: "server", label: "Xeon E5-2680 v4", os: "Gentoo", specs: ["14c/28t", "GTX 1070", "64G"] },
  { kind: "mac", label: "MacBook Pro 2017", os: "Arch", specs: ["i5-7360U", "8G"] },
];

export const contacts = [
  { id: "discord", label: "Discord", value: "https://discord.com/users/903314598596321331", display: "5ee5." },
  { id: "mail", label: "Mail", value: "e5@5ee5.dev", display: "e5@5ee5.dev" },
];

/** 88x31 buttons shown beside my own copyable one. */
export const friends = [
  { href: "https://pre1ude.dev", src: "https://pre1ude.dev/blankie.png", alt: "pre1ude.dev", title: "Laura!" },
  { href: "https://ring.5ee5.dev", src: "https://ring.5ee5.dev/button/88x31.svg", alt: "Loopback webring", title: "Loopback!" },
  { href: "https://www.gentoo.org/", src: "/gentoo.png", alt: "Gentoo Linux", title: "Gentoo!" },
  { href: "https://archlinux.org/", src: "/arch.png", alt: "Arch Linux", title: "Arch!" },
  { href: "https://www.mozilla.org/firefox/", src: "/firefox.gif", alt: "Firefox", title: "Firefox!" },
];
