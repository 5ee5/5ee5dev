import Link from "next/link";
import type { Project } from "@/data/projects";
import { getCommitCounts, getRepoMeta } from "@/lib/github";
import { formatRelativeTime } from "@/lib/time";

export default async function ProjectCard({ project }: { project: Project }) {
  const [meta, commits] = await Promise.all([
    getRepoMeta(project.github),
    getCommitCounts(project.github),
  ]);

  return (
    <article className="card group relative flex h-full flex-col justify-between p-6 transition-[border-color,transform] focus-within:border-accent-text hover:-translate-y-0.5 hover:border-accent-text">
      <div>
        {meta && (
          <p className="mb-2 flex flex-wrap gap-x-3 text-[13px] text-muted">
            {meta.language && (
              <span>
                <span aria-hidden="true" className="text-accent-text">
                  ●
                </span>{" "}
                {meta.language.toLowerCase()}
              </span>
            )}
            <span>updated {formatRelativeTime(meta.pushedAt)}</span>
            {meta.stars > 0 && <span>★ {meta.stars}</span>}
          </p>
        )}

        {/* The title link stretches over the whole card, so a click anywhere
            opens the detail page; the buttons below sit above it. */}
        <h2 className="mb-3 text-[1.15rem] font-bold text-accent-text transition-colors group-hover:text-foreground">
          <Link
            href={`/projects/${project.slug}`}
            className="outline-none after:absolute after:inset-0 after:content-['']"
          >
            {project.slug}/
          </Link>
        </h2>
        <p className="mb-4 text-[0.95rem] leading-[1.6] text-muted">
          {project.description}
        </p>
        <ul className="mb-4 flex flex-wrap gap-[0.4rem]">
          {project.tech.map((tech) => (
            <li key={tech} className="tag">
              {tech}
            </li>
          ))}
          {meta?.archived && (
            <li className="tag transition-colors group-hover:border-accent-text">
              archived
            </li>
          )}
        </ul>
      </div>

      <div>
        {commits && (
          <p className="mb-4 text-[13px] text-muted">
            <span className="text-accent-text">{commits.total}</span> commit
            {commits.total === 1 ? "" : "s"} ·{" "}
            <span className="text-accent-text">{commits.thisYear}</span> in{" "}
            {commits.year}
          </p>
        )}

        <div className="relative z-10 flex flex-wrap gap-2">
          {project.github && (
            <a
              href={project.github}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`View ${project.title} on GitHub`}
              className="btn-github"
            >
              <i className="fa-brands fa-github" /> github
            </a>
          )}
          {project.url && (
            <a
              href={project.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${project.title} live site`}
              className="btn-github"
            >
              <i className="fa-solid fa-globe" /> live ↗
            </a>
          )}
        </div>
      </div>
    </article>
  );
}
