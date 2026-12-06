import { ogCard, ogContentType, ogSize } from "@/lib/og";

export const size = ogSize;
export const contentType = ogContentType;
export const alt = "Guestbook on 5ee5.dev";

export default function Image() {
  return ogCard({ command: "cat ~/guestbook.txt", title: "guestbook/" });
}
