import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

/** Shared by every opengraph-image route. */
export const ogSize = { width: 1200, height: 630 };
export const ogContentType = "image/png";

/* The default (phosphor) theme's colours, from globals.css. */
const BG = "#040a06";
const SURFACE = "#06100a";
const EDGE = "#1d4a2c";
const ACCENT = "#4ade80";
const MUTED = "#6fbf88";
const FG = "#c6f6d3";

const FONTS = join(process.cwd(), "src/assets/fonts");

/** Long titles step down so they still fit in three lines. */
function titleSize(title: string): number {
  if (title.length <= 18) return 150;
  if (title.length <= 34) return 112;
  return 88;
}

/**
 * A 1200x630 link preview in the site's terminal style: the shell command
 * that "opened" the page, a big glowing title, and a footer line.
 */
export async function ogCard({
  command,
  title,
  footer,
}: {
  command: string;
  title: string;
  footer?: string;
}) {
  const [vt323, jetbrains] = await Promise.all([
    readFile(join(FONTS, "VT323-Regular.ttf")),
    readFile(join(FONTS, "JetBrainsMono-Regular.ttf")),
  ]);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          padding: 40,
          background: BG,
          fontFamily: "JetBrains Mono",
        }}
      >
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            padding: "48px 56px",
            border: `2px solid ${EDGE}`,
            background: SURFACE,
          }}
        >
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: 34, color: MUTED }}>{`$ ${command}`}</div>
            <div
              style={{
                marginTop: 24,
                fontFamily: "VT323",
                fontSize: titleSize(title),
                lineHeight: 0.95,
                color: ACCENT,
                textShadow: `0 0 24px ${ACCENT}66`,
              }}
            >
              {title}
            </div>
          </div>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              fontSize: 28,
              color: MUTED,
            }}
          >
            <span style={{ color: FG }}>5ee5.dev</span>
            <span>{footer ?? ""}</span>
          </div>
        </div>
      </div>
    ),
    {
      ...ogSize,
      fonts: [
        { name: "VT323", data: vt323, style: "normal", weight: 400 },
        { name: "JetBrains Mono", data: jetbrains, style: "normal", weight: 400 },
      ],
    }
  );
}
