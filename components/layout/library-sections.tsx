import Link from "next/link";
import { cn } from "@/lib/utils";
import { LIBRARY_SECTIONS, type LibrarySection } from "./nav-items";

/** Books · Series · Selling: three pages, one Library tab, always in view at the top. */
export function LibrarySections({ current }: { current: LibrarySection }) {
  return (
    <nav aria-label="Library sections" className="flex w-full rounded-full bg-muted p-1 sm:w-fit">
      {LIBRARY_SECTIONS.map((s) => (
        <Link
          key={s.id}
          href={s.href}
          aria-current={current === s.id ? "page" : undefined}
          className={cn(
            "inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-full px-4 text-sm font-medium text-muted-foreground hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none sm:flex-none",
            current === s.id && "bg-background text-foreground shadow-sm",
          )}
        >
          <s.icon className="size-4" aria-hidden />
          {s.label}
        </Link>
      ))}
    </nav>
  );
}
