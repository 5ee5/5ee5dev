import type { Metadata } from "next";
import Link from "next/link";
import Header from "@/components/Header";
import { projects } from "@/data/projects";
import ProjectCard from "@/components/ProjectCard";
import ProjectGrid from "@/components/ProjectGrid";
import { getAccountCommitCounts } from "@/lib/github";

export const metadata: Metadata = {
  title: "Projects",
  description:
    "Open-source projects by 5ee5: web apps, a webring, a language-learning app and games written in Rust.",
  alternates: { canonical: "/projects" },
  openGraph: {
    title: "Projects",
    description: "Open-source and web projects by 5ee5.",
    url: "/projects",
    siteName: "5ee5.dev",
  },
};

/** Tech shared by two or more projects, most common first. One-off tags
    would only ever filter down to a single card. */
function sharedTech(): string[] {
  const counts = new Map<string, number>();
  for (const project of projects) {
    for (const tech of project.tech) {
      counts.set(tech, (counts.get(tech) ?? 0) + 1);
    }
  }
  return [...counts]
    .filter(([, count]) => count > 1)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([tech]) => tech);
}

export default async function ProjectsPage() {
  const commits = await getAccountCommitCounts();

  return (
    <>
      <Header />
      <main id="main" className="layout">
        <Link href="/" className="back-link">
          $ cd ~
        </Link>

        <div>
          <p className="text-muted">$ cd ~/projects</p>
          <h1 className="font-display text-[72px] leading-none text-accent-text glow">
            projects/
          </h1>
        </div>

        <ProjectGrid
          filters={sharedTech()}
          items={projects.map((project) => ({
            slug: project.slug,
            tech: project.tech,
            card: <ProjectCard project={project} />,
          }))}
          trailing={
            <article className="flex flex-col justify-between border border-dashed border-edge p-6 transition-[border-color,transform] hover:-translate-y-0.5 hover:border-accent-text">
              <div>
                <h2 className="mb-3 text-[1.15rem] font-bold text-accent-text">
                  ~/github/*
                </h2>
                <p className="mb-4 text-[0.95rem] leading-[1.6] text-muted">
                  See my other repositories
                </p>
                {commits && (
                  <p className="mb-4 text-[13px] text-muted">
                    <span className="text-accent-text">{commits.total}</span>{" "}
                    commits across public repos ·{" "}
                    <span className="text-accent-text">{commits.thisYear}</span>{" "}
                    in {commits.year}
                  </p>
                )}
              </div>

              <a
                href="https://github.com/5ee5?tab=repositories"
                target="_blank"
                rel="noopener noreferrer"
                className="btn-github"
              >
                <i className="fa-brands fa-github" /> all repositories ↗
              </a>
            </article>
          }
        />
      </main>
    </>
  );
}
