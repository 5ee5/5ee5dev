import type { Metadata } from "next";
import profileImage from "../../../public/e5.png";
import TerminalJoke from "@/components/TerminalJoke";

export const metadata: Metadata = {
  title: "Permission denied",
  robots: { index: false, follow: false },
  // The homepage's preview, so the joke isn't given away, but its own link.
  openGraph: {
    title: "5ee5.dev",
    description: "Developer, Linux enthusiast, Runner.",
    url: "/sudo",
    siteName: "5ee5.dev",
    images: [profileImage.src],
  },
};

export default function SudoPage() {
  return (
    <TerminalJoke
      command="sudo -i"
      output="[sudo] password for visitor: "
      note="visitor is not in the sudoers file. This incident will be reported."
    />
  );
}
