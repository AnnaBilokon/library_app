import { normalizeIsbn } from "@/lib/isbn";
import { inLibrary } from "@/lib/selling";
import type { Book } from "@/lib/types";
import { normalize } from "./filters";
import { openReading } from "./reading-logic";

/**
 * What the Add sheet's "Log a reading" needs of a book: enough to find it, show it, and start,
 * update or finish it. Only the reading still going is kept, so the list stays small.
 */
export type LogBook = Pick<Book, "id" | "title" | "authors" | "coverSrc" | "language" | "status" | "pages" | "rating" | "timesRead" | "queuePosition" | "isbn" | "series"> &
  Pick<Book, "readings">;

export function toLogBook(b: Book): LogBook {
  const open = openReading(b.readings);
  return {
    id: b.id,
    title: b.title,
    authors: b.authors,
    coverSrc: b.coverSrc,
    language: b.language,
    status: b.status,
    pages: b.pages,
    rating: b.rating,
    timesRead: b.timesRead,
    queuePosition: b.queuePosition,
    isbn: b.isbn,
    series: b.series,
    readings: open ? [open] : [],
  };
}

/** The books you can log a reading for: everything in your Library (not the wishlist, not sold). */
export function logCandidates(books: Book[]): LogBook[] {
  return books.filter(inLibrary).map(toLogBook);
}

/** Before you type: the books you're reading (or paused), then the first few of Up next. */
export function logSuggestions(books: LogBook[], upNextLimit = 5): { reading: LogBook[]; upNext: LogBook[] } {
  const reading = books.filter((b) => b.status === "reading" || b.status === "paused");
  const upNext = books
    .filter((b) => b.queuePosition !== undefined && b.status !== "reading" && b.status !== "paused")
    .sort((a, b) => a.queuePosition! - b.queuePosition!)
    .slice(0, upNextLimit);
  return { reading, upNext };
}

/** Every word in the title, authors or series; or a whole ISBN for exactly that book. */
export function searchLogBooks(books: LogBook[], q: string, limit = 30): LogBook[] {
  const isbn = normalizeIsbn(q);
  if (isbn) return books.filter((b) => b.isbn === isbn);
  const terms = normalize(q).split(/\s+/).filter(Boolean);
  if (!terms.length) return [];
  const matches = books.filter((b) => {
    const haystack = normalize([b.title, ...b.authors, b.series ?? ""].join(" "));
    return terms.every((t) => haystack.includes(t));
  });
  // Titles that start with what you typed come first.
  const first = terms[0];
  return matches
    .sort((a, b) => Number(!normalize(a.title).startsWith(first)) - Number(!normalize(b.title).startsWith(first)) || a.title.localeCompare(b.title, "uk"))
    .slice(0, limit);
}
