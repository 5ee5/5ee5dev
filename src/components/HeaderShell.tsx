import Link from "next/link";

/**
 * The header bar without its data dependency. Kept free of "use client" and of
 * any server-only import so both the server `Header` and the client error
 * boundaries can render it; the commit dropdown arrives as `children`.
 */
export default function HeaderShell({
  children,
}: {
  children?: React.ReactNode;
}) {
  return (
    <header className="relative flex flex-wrap items-center justify-between gap-3 border-b border-edge bg-header px-6 py-[0.8rem] text-on-header narrow:px-4 max-sm:gap-x-2">
      <Link href="/" className="font-bold transition-colors hover:text-foreground">
        5ee5<span className="text-muted max-sm:hidden">@gentoo:~$</span>
      </Link>

      <nav aria-label="Main" className="flex items-center gap-4 max-sm:gap-1.5 max-sm:text-sm">
        <Link
          href="/projects"
          className="text-accent-text transition-colors hover:text-foreground"
        >
          [projects]
        </Link>
        <Link
          href="/blog"
          className="text-accent-text transition-colors hover:text-foreground"
        >
          [blog]
        </Link>
        <Link
          href="/running"
          className="text-accent-text transition-colors hover:text-foreground"
        >
          [running]
        </Link>
        {children}
      </nav>
    </header>
  );
}
