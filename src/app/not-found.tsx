import type { Metadata } from "next";
import Link from "next/link";
import Header from "@/components/Header";
import NotFoundCommand from "@/components/NotFoundCommand";

export const metadata: Metadata = {
  title: "Page not found | 5ee5.dev",
};

export default function NotFound() {
  return (
    <>
      <Header />
      <main id="main" className="layout max-w-[860px]">
        <Link href="/" className="back-link">
          $ cd ~
        </Link>
        <section className="card p-6">
          <NotFoundCommand />
          <h1 className="mb-4 font-display text-[96px] leading-none text-accent-text glow">
            404
          </h1>
          <p className="text-muted">
            That page doesn&apos;t exist. It may have moved, or the link may be
            wrong.
          </p>
          <p className="mt-6 text-muted">$ ls ~</p>
          <ul className="mt-1 flex flex-wrap gap-x-6 gap-y-1">
            {["projects", "blog", "running", "guestbook"].map((dir) => (
              <li key={dir}>
                <Link
                  href={`/${dir}`}
                  className="text-accent-text transition-colors hover:text-foreground"
                >
                  {dir}/
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </main>
    </>
  );
}
