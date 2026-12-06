import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { Marked, type Tokens } from "marked";

const POSTS_DIR = path.join(process.cwd(), "content/blog");

const escapeAttr = (s: string) =>
  s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

/**
 * Images go in `public/blog/` and are written `![alt text](/blog/name.png)`.
 * An optional title, `![alt](/blog/name.png "A caption")`, becomes a caption
 * under the image. They load lazily so a long post doesn't fetch them all up
 * front.
 */
const markdown = new Marked({
  renderer: {
    // `id` is set by readPost (see `anchor`), so headings can be linked to.
    heading(token) {
      const { depth, tokens } = token;
      const id = (token as Tokens.Heading & { id?: string }).id;
      const attr = id ? ` id="${escapeAttr(id)}"` : "";
      return `<h${depth}${attr}>${this.parser.parseInline(tokens)}</h${depth}>\n`;
    },
    image({ href, title, text }) {
      const caption = title ? ` title="${escapeAttr(title)}"` : "";
      return `<img src="${escapeAttr(href)}" alt="${escapeAttr(text)}"${caption} loading="lazy" decoding="async">`;
    },
    // A paragraph that is only an image becomes a <figure>. Nesting one in a
    // <p> isn't valid HTML.
    paragraph({ tokens }) {
      const [only] = tokens;
      if (tokens.length !== 1 || only.type !== "image") return false;
      const caption = only.title
        ? `<figcaption>${escapeAttr(only.title)}</figcaption>`
        : "";
      return `<figure>${this.parser.parseInline(tokens)}${caption}</figure>\n`;
    },
  },
});

export type PostMeta = {
  slug: string;
  title: string;
  /** "YYYY-MM-DD", or "YYYY-MM-DD HH:MM" when the post gives a time. */
  date: string;
  /** Epoch ms of `date`, read in the build machine's time zone. */
  timestamp: number;
  summary: string;
  draft: boolean;
};

export type TocEntry = { id: string; text: string };

export type Post = PostMeta & {
  html: string;
  /** Rough reading time at 200 words a minute, at least 1. */
  minutes: number;
  /** The post's `##` sections, in order. */
  toc: TocEntry[];
};

const WORDS_PER_MINUTE = 200;

/** A URL fragment for a heading: lowercase words joined by dashes. */
function anchor(text: string): string {
  return (
    text
      .toLowerCase()
      .replace(/<[^>]*>/g, "")
      .replace(/[^\p{L}\p{N}\s-]/gu, "")
      .trim()
      .replace(/\s+/g, "-") || "section"
  );
}

/**
 * Quote the date in frontmatter ("2026-11-02 14:30") and it is shown exactly as
 * written, in your own time zone. Unquoted, YAML turns it into a UTC Date.
 */
function formatDate(raw: unknown): string | null {
  if (typeof raw === "string") {
    const match = raw.match(/^(\d{4}-\d{2}-\d{2})(?:[ T](\d{2}:\d{2}))?/);
    return match ? (match[2] ? `${match[1]} ${match[2]}` : match[1]) : null;
  }
  if (raw instanceof Date && !Number.isNaN(raw.getTime())) {
    const iso = raw.toISOString();
    return iso.endsWith("T00:00:00.000Z")
      ? iso.slice(0, 10)
      : `${iso.slice(0, 10)} ${iso.slice(11, 16)}`;
  }
  return null;
}

function readPost(file: string): Post {
  const { data, content } = matter(
    fs.readFileSync(path.join(POSTS_DIR, file), "utf8")
  );
  const slug = file.replace(/\.md$/, "");

  // Fail the build on bad frontmatter rather than publishing a broken page.
  const date = formatDate(data.date);
  if (typeof data.title !== "string" || !date) {
    throw new Error(`${file}: frontmatter needs a title and a valid date`);
  }

  return {
    slug,
    title: data.title,
    date,
    timestamp: new Date(
      date.length === 10 ? `${date}T00:00` : date.replace(" ", "T")
    ).getTime(),
    summary: typeof data.summary === "string" ? data.summary : "",
    draft: data.draft === true,
    ...render(content),
  };
}

/** HTML with anchored headings, the table of contents, and reading time. */
function render(content: string): Pick<Post, "html" | "toc" | "minutes"> {
  const tokens = markdown.lexer(content);
  const toc: TocEntry[] = [];
  const seen = new Map<string, number>();

  for (const token of tokens) {
    if (token.type !== "heading" || token.depth > 3) continue;
    const heading = token as Tokens.Heading & { id?: string };
    const base = anchor(heading.text);
    const count = seen.get(base) ?? 0;
    seen.set(base, count + 1);
    heading.id = count ? `${base}-${count}` : base;
    if (heading.depth === 2) toc.push({
        id: heading.id,
        // Plain text: drop inline-markdown markers like `code` and **bold**.
        text: heading.text.replace(/[`*_]/g, ""),
      });
  }

  const words = content.split(/\s+/).filter(Boolean).length;
  return {
    html: markdown.parser(tokens),
    toc,
    minutes: Math.max(1, Math.round(words / WORDS_PER_MINUTE)),
  };
}

/** Newest first. Drafts show up in `next dev` and are left out of builds. */
export function getAllPosts(): Post[] {
  if (!fs.existsSync(POSTS_DIR)) return [];

  return fs
    .readdirSync(POSTS_DIR)
    .filter((file) => file.endsWith(".md"))
    .map(readPost)
    .filter((post) => !post.draft || process.env.NODE_ENV !== "production")
    .sort((a, b) => b.date.localeCompare(a.date));
}

export function getPost(slug: string): Post | undefined {
  return getAllPosts().find((post) => post.slug === slug);
}
