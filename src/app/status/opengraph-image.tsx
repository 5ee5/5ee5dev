import { ogCard, ogContentType, ogSize } from "@/lib/og";

export const size = ogSize;
export const contentType = ogContentType;
export const alt = "Status on 5ee5.dev";

export default function Image() {
  return ogCard({ command: "uptime", title: "status/" });
}
