"use client";

import { Suspense } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { AddSheet } from "./add-sheet";
import { isActive, NAV_ITEMS } from "./nav-items";

/**
 * Bottom tab bar for phones (hidden from the md breakpoint up): four places, Add in the middle.
 * `dots`: tabs (by href) with something new, like unseen release picks on the Wishlist.
 */
export function MobileNav({ dots = [] }: { dots?: string[] }) {
  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-40 bg-background/90 shadow-[0_-10px_30px_-18px_rgb(0_0_0/0.35)] pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden"
    >
      {/* The current path is only known at request time on dynamic routes, so the
          prerendered version shows no active tab and the highlight streams in. */}
      <Suspense fallback={<Tabs pathname={null} dots={dots} />}>
        <ActiveTabs dots={dots} />
      </Suspense>
    </nav>
  );
}

function ActiveTabs({ dots }: { dots: string[] }) {
  return <Tabs pathname={usePathname()} dots={dots} />;
}

const [first, second, ...rest] = NAV_ITEMS;

function Tabs({ pathname, dots }: { pathname: string | null; dots: string[] }) {
  return (
    // Room at the edges so the outer labels clear rounded screen corners.
    <ul className="grid grid-cols-5 pr-[max(1rem,env(safe-area-inset-right))] pl-[max(1rem,env(safe-area-inset-left))]">
      {[first, second].map((item) => (
        <Tab key={item.href} item={item} pathname={pathname} dot={dots.includes(item.href)} />
      ))}
      <li className="grid place-items-center">
        <AddSheet variant="tab" />
      </li>
      {rest.map((item) => (
        <Tab key={item.href} item={item} pathname={pathname} dot={dots.includes(item.href)} />
      ))}
    </ul>
  );
}

function Tab({ item: { href, label, icon: Icon }, pathname, dot }: { item: (typeof NAV_ITEMS)[number]; pathname: string | null; dot: boolean }) {
  const active = pathname !== null && isActive(href, pathname);
  return (
    <li>
      <Link
        href={href}
        aria-current={active ? "page" : undefined}
        className={cn(
          "flex h-14 flex-col items-center justify-center gap-1 text-[11px] font-medium text-muted-foreground transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring",
          active && "text-foreground",
        )}
      >
        <span className={cn("relative grid h-7 w-12 place-items-center rounded-full", active && "bg-highlight text-highlight-foreground")}>
          <Icon className="size-5" aria-hidden />
          {dot && <span className="absolute top-0.5 right-2.5 size-2 rounded-full bg-primary ring-2 ring-background dark:bg-highlight" aria-hidden />}
        </span>
        {label}
        {dot && <span className="sr-only">(new)</span>}
      </Link>
    </li>
  );
}
