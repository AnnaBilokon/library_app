"use client";

import { Suspense } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { isActive, NAV_ITEMS } from "./nav-items";

/** Text navigation in the top bar (desktop). `dots`: places (by href) with something new. */
export function MainNav({ dots = [] }: { dots?: string[] }) {
  return (
    <nav aria-label="Main" className="hidden md:block">
      {/* The current path is only known at request time on dynamic routes, so the
          prerendered version shows no active link and the highlight streams in. */}
      <Suspense fallback={<Links pathname={null} dots={dots} />}>
        <ActiveLinks dots={dots} />
      </Suspense>
    </nav>
  );
}

function ActiveLinks({ dots }: { dots: string[] }) {
  return <Links pathname={usePathname()} dots={dots} />;
}

function Links({ pathname, dots }: { pathname: string | null; dots: string[] }) {
  return (
    <ul className="flex items-center gap-1">
      {NAV_ITEMS.map(({ href, label }) => {
        const active = pathname !== null && isActive(href, pathname);
        return (
          <li key={href}>
            <Link
              href={href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "relative inline-flex h-9 items-center rounded-full px-3.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none",
                active && "bg-highlight text-highlight-foreground hover:text-highlight-foreground",
              )}
            >
              {label}
              {dots.includes(href) && (
                <>
                  <span className="ml-1.5 size-2 rounded-full bg-primary dark:bg-highlight" aria-hidden />
                  <span className="sr-only">(new)</span>
                </>
              )}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
