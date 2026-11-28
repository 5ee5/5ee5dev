import Image, { type ImageProps } from "next/image";
import { DEFAULT_THEME, THEMES } from "@/lib/themes";
import type { ThemedImages } from "@/lib/theme-images";

/* One image per theme, with CSS (themeCss in lib/themes.ts) hiding all but the
   current theme's, so a switch is instant. Every page load starts on the
   default theme, so `eager` loads that copy straight away; the rest are lazy,
   and browsers don't fetch a lazy image until it's displayed. */
export default function ThemedImage({
  images,
  alt,
  eager = false,
  ...props
}: Omit<ImageProps, "src" | "loading" | "preload" | "priority"> & {
  images: ThemedImages;
  /** Load the default theme's copy eagerly, for an image above the fold. */
  eager?: boolean;
}) {
  return THEMES.map(({ name }) => (
    <Image
      key={name}
      {...props}
      alt={alt}
      src={images[name]}
      data-themed={name}
      loading={eager && name === DEFAULT_THEME.name ? "eager" : "lazy"}
    />
  ));
}
