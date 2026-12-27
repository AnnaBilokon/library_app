"use client";

import Link from "next/link";
import { CalendarClock, ChevronRight, Sparkles } from "lucide-react";
import { todayLocal } from "@/lib/dates";
import { releasesRowParts } from "@/lib/releases/row";
import type { Book } from "@/lib/types";

/**
 * One quiet line about releases instead of two big blocks: new picks and near release days, linking
 * to Releases. Not shown when there's nothing new.
 */
export function ReleasesRow({ newPicks, wishlist }: { newPicks: number; wishlist: Book[] }) {
  const parts = releasesRowParts(newPicks, wishlist, todayLocal());
  if (parts.length === 0) return null;
  const Icon = newPicks > 0 ? Sparkles : CalendarClock;
  return (
    <Link
      href="/releases"
      className="flex items-center gap-3 rounded-2xl bg-accent/70 px-4 py-3 text-sm transition-colors hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none dark:bg-accent/60"
    >
      <Icon className="size-5 shrink-0 text-primary dark:text-highlight" aria-hidden />
      <span className="min-w-0 flex-1">
        <span className="font-semibold">Releases</span>
        <span className="text-muted-foreground"> · {parts.join(" · ")}</span>
      </span>
      <ChevronRight className="size-4 shrink-0 text-muted-foreground" aria-hidden />
    </Link>
  );
}
