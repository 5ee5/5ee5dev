import type { Metadata, Viewport } from "next";
import profileImage from "../../public/e5.png";
import blinkieImage from "../../public/5ee5.gif";
import SkipLink from "@/components/SkipLink";
import TabTitleBlink from "@/components/TabTitleBlink";
import TerminalRain from "@/components/TerminalRain";
import TerminalSnow from "@/components/TerminalSnow";
import CrtOverlay from "@/components/CrtOverlay";
import KernelPanic from "@/components/KernelPanic";
import { themeCss } from "@/lib/themes";
import { BOOT_GATE } from "@/lib/boot";
import { fontVariables } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://5ee5.dev"),
  title: "5ee5dev",
  /* Deliberately differs from openGraph.description below, which the webring reads. */
  description: "Personal site of 5ee5",
  icons: {
    icon: "/e5.ico",
  },
  openGraph: {
    title: "5ee5.dev",
    description: "Developer, Linux enthusiast, Runner.",
    url: "https://5ee5.dev/",
    siteName: "5ee5.dev",
    images: [`https://5ee5.dev${profileImage.src}`],
  },
  other: {
    "pride-flag": "transgender",
    "site-button": `https://5ee5.dev${blinkieImage.src}`,
  },
};

export const viewport: Viewport = {
  themeColor: "#071209",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      // BOOT_GATE may add `booting` before hydration.
      suppressHydrationWarning
      className={`scheme-dark overflow-x-clip ${fontVariables}`}
    >
      <head>
        <style dangerouslySetInnerHTML={{ __html: themeCss }} />
        <script dangerouslySetInnerHTML={{ __html: BOOT_GATE }} />
      </head>
      <body className="min-h-screen overflow-x-clip bg-background text-foreground">
        <SkipLink />
        <TabTitleBlink />
        {children}
        <TerminalRain />
        <TerminalSnow />
        <CrtOverlay />
        <KernelPanic />
      </body>
    </html>
  );
}
