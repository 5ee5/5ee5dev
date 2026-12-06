import { getAllPosts, getPost } from "@/lib/blog";
import { ogCard, ogContentType, ogSize } from "@/lib/og";

export const size = ogSize;
export const contentType = ogContentType;
export const alt = "Blog post on 5ee5.dev";

export function generateStaticParams() {
  return getAllPosts().map((post) => ({ slug: post.slug }));
}

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = getPost(slug);
  return ogCard({
    command: `cat ~/blog/${slug}.md`,
    title: post?.title ?? slug,
    footer: post ? `${post.date.slice(0, 10)} · ~${post.minutes} min read` : undefined,
  });
}
