"use client";

import { Suspense } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { isActive, NAV_ITEMS } from "./nav-items";

/** Bottom tab bar for phones (hidden from the md breakpoint up): four places, Add in the middle. */
export function MobileNav() {
  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-40 bg-background/90 shadow-[0_-10px_30px_-18px_rgb(0_0_0/0.35)] pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden"
    >
      {/* The current path is only known at request time on dynamic routes, so the
          prerendered version shows no active tab and the highlight streams in. */}
      <Suspense fallback={<Tabs pathname={null} />}>
        <ActiveTabs />
      </Suspense>
    </nav>
  );
}

function ActiveTabs() {
  return <Tabs pathname={usePathname()} />;
}

const [first, second, ...rest] = NAV_ITEMS;

function Tabs({ pathname }: { pathname: string | null }) {
  return (
    // Room at the edges so the outer labels clear rounded screen corners.
    <ul className="grid grid-cols-5 pr-[max(1rem,env(safe-area-inset-right))] pl-[max(1rem,env(safe-area-inset-left))]">
      {[first, second].map((item) => (
        <Tab key={item.href} item={item} pathname={pathname} />
      ))}
      <li className="grid place-items-center">
        <Link
          href="/books/new"
          aria-label="Add a book"
          aria-current={pathname === "/books/new" ? "page" : undefined}
          className="grid size-12 place-items-center rounded-full bg-primary text-primary-foreground shadow-md transition-transform active:scale-95 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
        >
          <Plus className="size-6" aria-hidden />
        </Link>
      </li>
      {rest.map((item) => (
        <Tab key={item.href} item={item} pathname={pathname} />
      ))}
    </ul>
  );
}

function Tab({ item: { href, label, icon: Icon }, pathname }: { item: (typeof NAV_ITEMS)[number]; pathname: string | null }) {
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
        <span className={cn("grid h-7 w-12 place-items-center rounded-full", active && "bg-highlight text-highlight-foreground")}>
          <Icon className="size-5" aria-hidden />
        </span>
        {label}
      </Link>
    </li>
  );
}
