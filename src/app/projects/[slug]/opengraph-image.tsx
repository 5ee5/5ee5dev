import { projects } from "@/data/projects";
import { ogCard, ogContentType, ogSize } from "@/lib/og";

export const size = ogSize;
export const contentType = ogContentType;
export const alt = "Project on 5ee5.dev";

export function generateStaticParams() {
  return projects.map((project) => ({ slug: project.slug }));
}

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = projects.find((p) => p.slug === slug);
  return ogCard({
    command: `cd ~/projects/${slug}`,
    title: project?.title ?? slug,
    footer: project?.tech.join(" · "),
  });
}
