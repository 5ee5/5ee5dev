import type { StaticImageData } from "next/image";
import type { ThemeName } from "./themes";

// Made from the green originals by scripts/theme-assets.py.
import profile from "../../public/e5.png";
import profileGentoo from "../../public/e5-gentoo.png";
import profileArch from "../../public/e5-arch.png";
import profileFirefox from "../../public/e5-firefox.png";
import profileLoopback from "../../public/e5-loopback.png";
import button from "../../public/5ee5.png";
import buttonGentoo from "../../public/5ee5-gentoo.png";
import buttonArch from "../../public/5ee5-arch.png";
import buttonFirefox from "../../public/5ee5-firefox.png";
import buttonLoopback from "../../public/5ee5-loopback.png";

export type ThemedImages = Record<ThemeName, StaticImageData>;

export const profileImages: ThemedImages = {
  green: profile,
  gentoo: profileGentoo,
  arch: profileArch,
  firefox: profileFirefox,
  loopback: profileLoopback,
};

/** My 88x31 button. */
export const buttonImages: ThemedImages = {
  green: button,
  gentoo: buttonGentoo,
  arch: buttonArch,
  firefox: buttonFirefox,
  loopback: buttonLoopback,
};

/** Favicons live in public/ under these paths. */
export const favicon = (theme: ThemeName) =>
  theme === "green" ? "/e5.ico" : `/e5-${theme}.ico`;
