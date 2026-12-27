import Link from "next/link";
import { cn } from "@/lib/utils";
import { LIBRARY_SECTIONS, WISHLIST_SECTIONS, type LibrarySection, type Section, type WishlistSection } from "./nav-items";

/** A tab's own sections (Books · Series · Selling, Wishlist · Releases): pages switched at the top, always in view. */
function SectionTabs({ label, sections, current, dot }: { label: string; sections: readonly Section[]; current: string; dot?: string }) {
  return (
    <nav aria-label={label} className="flex w-full rounded-full bg-muted p-1 sm:w-fit">
      {sections.map((s) => (
        <Link
          key={s.id}
          href={s.href}
          aria-current={current === s.id ? "page" : undefined}
          className={cn(
            "relative inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-full px-4 text-sm font-medium text-muted-foreground hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none sm:flex-none",
            current === s.id && "bg-background text-foreground shadow-sm",
          )}
        >
          <s.icon className="size-4" aria-hidden />
          {s.label}
          {dot === s.id && (
            <>
              <span className="size-2 rounded-full bg-primary dark:bg-highlight" aria-hidden />
              <span className="sr-only">(new)</span>
            </>
          )}
        </Link>
      ))}
    </nav>
  );
}

export function LibrarySections({ current }: { current: LibrarySection }) {
  return <SectionTabs label="Library sections" sections={LIBRARY_SECTIONS} current={current} />;
}

/** `newReleases` puts a dot on Releases while there are picks you haven't seen. */
export function WishlistSections({ current, newReleases }: { current: WishlistSection; newReleases?: boolean }) {
  return <SectionTabs label="Wishlist sections" sections={WISHLIST_SECTIONS} current={current} dot={newReleases ? "releases" : undefined} />;
}
