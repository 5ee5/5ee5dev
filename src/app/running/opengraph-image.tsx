import { ogCard, ogContentType, ogSize } from "@/lib/og";
import { getRunLog, runCount } from "@/lib/strava";

export const size = ogSize;
export const contentType = ogContentType;
export const alt = "5ee5's running log";
// Same hourly refresh as the page's Strava data.
export const revalidate = 3600;

export default async function Image() {
  const latest = (await getRunLog())?.years[0];
  return ogCard({
    command: "tail ~/runs.log",
    title: "running/",
    footer: latest
      ? `${Math.round(latest.km)} km · ${runCount(latest.runs)} in ${latest.year}`
      : undefined,
  });
}
