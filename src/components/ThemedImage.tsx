import Image, { type ImageProps } from "next/image";
import { THEMES } from "@/lib/themes";
import type { ThemedImages } from "@/lib/theme-images";

/* One image per theme, with CSS (themeCss in lib/themes.ts) hiding all but the
   current theme's, so a saved theme shows its own from the first paint. They
   all load lazily because browsers don't fetch a lazy image that isn't
   displayed, so only the visible one is downloaded. */
export default function ThemedImage({
  images,
  alt,
  ...props
}: Omit<ImageProps, "src" | "loading" | "preload" | "priority"> & {
  images: ThemedImages;
}) {
  return THEMES.map(({ name }) => (
    <Image
      key={name}
      {...props}
      alt={alt}
      src={images[name]}
      data-themed={name}
      loading="lazy"
    />
  ));
}
