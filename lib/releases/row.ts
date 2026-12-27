import type { Book } from "@/lib/types";
import { releaseReminders } from "@/lib/wishlist";

/** Release days within this many days count as "this week" on the row. */
const NEAR_DAYS = 7;

/** What the row says: new picks, and wishlist books out lately or coming within a week. */
export function releasesRowParts(newPicks: number, wishlist: Book[], today: string): string[] {
  const { soon, out } = releaseReminders(wishlist, today, NEAR_DAYS);
  const parts: string[] = [];
  if (newPicks > 0) parts.push(newPicks === 1 ? "1 new pick for you" : `${newPicks} new picks for you`);
  if (out.length > 0) parts.push(`${out.length} just out`);
  if (soon.length > 0) parts.push(`${soon.length} out this week`);
  return parts;
}
