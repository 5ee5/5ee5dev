export type Project = {
  slug: string;
  title: string;
  description: string;
  tech: string[];
  github?: string;
  /** Live site, shown as a second button next to the GitHub link. */
  url?: string;
  /** 3-5 bullets for the detail page. Omit to hide the Highlights section. */
  highlights?: string[];
};

export const projects: Project[] = [
  {
    slug: "codebuddy",
    title: "CodeBuddy",
    description:
      "AI programming tutor for beginners: explains concepts, helps debug code, and offers practice exercises.",
    tech: ["Next.js", "TypeScript", "Supabase", "Claude API"],
    github: "https://github.com/5ee5/codebuddy",
    url: "https://codebuddy.5ee5.dev",
    highlights: [
      "Learn and Debug modes powered by Claude, adapted to the learner's level",
      "Practice mode checks answers locally, without AI, and is open to everyone",
      "Class-code sign-up, email confirmation and password reset via Resend",
      "Self-hosted with PM2 behind a Cloudflare Tunnel",
    ],
  },
  {
    slug: "5ee5dev",
    title: "5ee5.dev",
    description: "My personal website",
    tech: ["Next.js", "React"],
    github: "https://github.com/5ee5/5ee5dev",
    highlights: [
      "Next.js App Router with TypeScript and Tailwind v4",
      "A running page with weekly mileage and races, pulled from the Strava API",
      "Terminal-style link preview images generated for each page",
      "Six colour themes, plus optional terminal rain and CRT effects",
      "Self-hosted behind nginx and a Cloudflare Tunnel, deployed with PM2",
    ],
  },
  {
    slug: "loopback",
    title: "Loopback",
    description: "A small webring for personal websites.",
    tech: ["Next.js", "TypeScript", "SQLite", "Drizzle"],
    github: "https://github.com/5ee5/loopback",
    url: "https://ring.5ee5.dev",
    highlights: [
      "Previous, next and random links that skip members who are no longer active",
      "Embeds as a tiny no-dependency widget or a one-line iframe with no JavaScript",
      "Applications are reviewed by hand in an admin area with an append-only audit log",
      "Self-hosted with PM2 behind a Cloudflare Tunnel, in a black-and-white terminal theme",
    ],
  },
  {
    slug: "platformer",
    title: "Platformer",
    description:
      "A small 2D platformer in Rust with tuned movement, 40 levels built in LDtk, and sound synthesized in code.",
    tech: ["Rust", "macroquad", "LDtk"],
    github: "https://github.com/5ee5/platformer",
    highlights: [
      "Coyote time, jump buffering and variable jump height, with swept tile collision so nothing clips through walls",
      "40 levels with stompable walkers, spiked enemies, flyers, moving platforms and checkpoints",
      "Tests replay the real player physics to prove every level can be finished with every coin",
      "All sound effects and music are synthesized at startup, with no audio files",
    ],
  },
  {
    slug: "viper",
    title: "Viper",
    description:
      "Snake in Rust, laid as a Roman floor mosaic, with sound and music synthesized in code.",
    tech: ["Rust", "macroquad"],
    github: "https://github.com/5ee5/viper",
    highlights: [
      "Every cell is a marble stone set in grout, and the serpent slips under a brick meander border to wrap",
      "Eight pickups from egg to laurel wreath, worth 1 to 15 points, with speed rising as you score",
      "A two-turn input queue on its own clock, so quick turns never fold the snake back onto itself",
      "Lyre, aulos, frame drum and sistrum music in D Dorian, all synthesized at startup with no audio files",
    ],
  },
  {
    slug: "stackfall",
    title: "Stackfall",
    description:
      "A falling-block puzzle game in Rust set in a container port, where a gantry crane carries each piece.",
    tech: ["Rust", "macroquad"],
    github: "https://github.com/5ee5/stackfall",
    highlights: [
      "SRS rotation with wall kicks, a 7-bag randomizer, lock delay and tuned DAS/ARR",
      "Hold slot, 5-piece next queue and a ghost piece, with combo and back-to-back scoring",
      "A sea-shanty soundtrack and dockside sound effects, all synthesized in code",
      "Game logic is separate from rendering and unit tested",
    ],
  },
];
