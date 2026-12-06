import { ogCard, ogContentType, ogSize } from "@/lib/og";
import { getRunLog } from "@/lib/strava";

export const size = ogSize;
export const contentType = ogContentType;
export const alt = "5ee5's running log";
// Same hourly refresh as the page's Strava data.
export const revalidate = 3600;

export default async function Image() {
  const log = await getRunLog();
  return ogCard({
    command: "tail ~/runs.log",
    title: "running/",
    footer: log
      ? `${Math.round(log.ytd.km)} km · ${log.ytd.runs} runs in ${log.year}`
      : undefined,
  });
}
