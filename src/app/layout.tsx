import type { Metadata, Viewport } from "next";
import profileImage from "../../public/e5.png";
import blinkieImage from "../../public/5ee5.png";
import InlineScript from "@/components/InlineScript";
import SkipLink from "@/components/SkipLink";
import TabTitleBlink from "@/components/TabTitleBlink";
import ThemeSync from "@/components/ThemeSync";
import { themeCss, themeScript } from "@/lib/themes";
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
    // The head script sets data-theme on <html> before hydration.
    <html
      lang="en"
      className={`scheme-dark overflow-x-clip ${fontVariables}`}
      suppressHydrationWarning
    >
      <head>
        <style dangerouslySetInnerHTML={{ __html: themeCss }} />
        <InlineScript html={themeScript} />
      </head>
      <body className="min-h-screen overflow-x-clip bg-background text-foreground">
        <SkipLink />
        <ThemeSync />
        <TabTitleBlink />
        {children}
      </body>
    </html>
  );
}
