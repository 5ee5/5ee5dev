import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Header from "@/components/Header";
import PostDate from "@/components/PostDate";
import { getAllPosts, getPost } from "@/lib/blog";

type Params = Promise<{ slug: string }>;

/* Posts are files in content/blog, so anything outside generateStaticParams
   is a real 404. */
export const dynamicParams = false;

export function generateStaticParams() {
  return getAllPosts().map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Params;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = getPost(slug);

  if (!post) {
    return { title: "Post Not Found" };
  }

  return {
    title: post.title,
    description: post.summary || undefined,
    alternates: { canonical: `/blog/${post.slug}` },
    // Replaces the root's openGraph wholesale, so siteName comes along; the
    // image is this segment's opengraph-image.
    openGraph: {
      title: post.title,
      description: post.summary || undefined,
      url: `/blog/${post.slug}`,
      siteName: "5ee5.dev",
      type: "article",
    },
  };
}

export default async function PostPage({ params }: { params: Params }) {
  const { slug } = await params;
  const post = getPost(slug);

  if (!post) notFound();

  return (
    <>
      <Header />
      <main id="main" className="layout max-w-[860px]">
        <Link href="/blog" className="back-link">
          $ cd ..
        </Link>

        <article className="card min-w-0 p-6">
          <p className="text-muted">$ cat ~/blog/{post.slug}.md</p>
          <h1 className="mt-2 mb-2 font-display text-[64px] leading-none text-accent-text glow">
            {post.title}
          </h1>
          <p className="mb-6 text-[0.85rem] text-muted">
            <PostDate date={post.date} timestamp={post.timestamp} />
            {` · ~${post.minutes} min read`}
            {post.draft && " · draft"}
          </p>
          {/* Only worth it once there's something to jump between. */}
          {post.toc.length >= 3 && (
            <nav
              aria-label="Contents"
              className="mb-6 border border-edge bg-raised px-4 py-3 text-[0.9rem]"
            >
              <p className="mb-2 text-muted">$ grep &apos;^##&apos; {post.slug}.md</p>
              <ol className="grid gap-1">
                {post.toc.map((entry, i) => (
                  <li key={entry.id}>
                    <a
                      href={`#${entry.id}`}
                      className="text-accent-text transition-colors hover:text-foreground"
                    >
                      <span className="text-muted">{i + 1}.</span> {entry.text}
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
          )}
          <div
            className="post-body"
            dangerouslySetInnerHTML={{ __html: post.html }}
          />
        </article>
      </main>
    </>
  );
}
