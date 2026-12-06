import { ogCard, ogContentType, ogSize } from "@/lib/og";

export const size = ogSize;
export const contentType = ogContentType;
export const alt = "Projects on 5ee5.dev";

export default function Image() {
  return ogCard({ command: "ls ~/projects", title: "projects/" });
}
