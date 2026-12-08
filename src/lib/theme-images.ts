import type { StaticImageData } from "next/image";
import type { ThemeName } from "./themes";

// Profile pictures: recoloured from the green original by scripts/theme-assets.py.
// Buttons: drawn per theme by scripts/blinkie.py.
import profile from "../../public/e5.png";
import profileGentoo from "../../public/e5-gentoo.png";
import profileArch from "../../public/e5-arch.png";
import profileFirefox from "../../public/e5-firefox.png";
import profileLoopback from "../../public/e5-loopback.png";
import profilePre1ude from "../../public/e5-pre1ude.png";
import button from "../../public/5ee5.gif";
import buttonGentoo from "../../public/5ee5-gentoo.gif";
import buttonArch from "../../public/5ee5-arch.gif";
import buttonFirefox from "../../public/5ee5-firefox.gif";
import buttonLoopback from "../../public/5ee5-loopback.gif";
import buttonPre1ude from "../../public/5ee5-pre1ude.gif";

export type ThemedImages = Record<ThemeName, StaticImageData>;

export const profileImages: ThemedImages = {
  green: profile,
  gentoo: profileGentoo,
  arch: profileArch,
  firefox: profileFirefox,
  loopback: profileLoopback,
  pre1ude: profilePre1ude,
};

/** My animated 88x31 button. */
export const buttonImages: ThemedImages = {
  green: button,
  gentoo: buttonGentoo,
  arch: buttonArch,
  firefox: buttonFirefox,
  loopback: buttonLoopback,
  pre1ude: buttonPre1ude,
};

/** Favicons live in public/ under these paths. */
export const favicon = (theme: ThemeName) =>
  theme === "green" ? "/e5.ico" : `/e5-${theme}.ico`;
