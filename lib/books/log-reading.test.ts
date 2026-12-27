import { describe, expect, it } from "vitest";
import type { Book } from "@/lib/types";
import { logCandidates, logSuggestions, searchLogBooks, toLogBook } from "./log-reading";

const book = (title: string, o: Partial<Book> = {}): Book =>
  ({ id: title, title, authors: [], genres: [], readings: [], status: "to-read", wanted: false, timesRead: 0, ...o }) as unknown as Book;

describe("logCandidates", () => {
  it("keeps Library books only: no wishlist, no sold", () => {
    const books = [book("Mine"), book("Wanted", { wanted: true }), book("Sold", { soldAt: "2026-01-01" })];
    expect(logCandidates(books).map((b) => b.title)).toEqual(["Mine"]);
  });

  it("keeps only the reading still going", () => {
    const b = book("A", {
      readings: [
        { id: "old", outcome: "finished", finishedAt: "2025-01-01" },
        { id: "now", startedAt: "2026-12-01", progressPage: 40 },
      ],
    });
    expect(toLogBook(b).readings.map((r) => r.id)).toEqual(["now"]);
  });
});

describe("logSuggestions", () => {
  it("lists books in progress, then Up next in queue order", () => {
    const list = [
      book("Second", { queuePosition: 2 }),
      book("Reading", { status: "reading" }),
      book("First", { queuePosition: 1 }),
      book("Paused", { status: "paused", queuePosition: 3 }),
      book("Other"),
    ].map(toLogBook);
    const { reading, upNext } = logSuggestions(list);
    expect(reading.map((b) => b.title)).toEqual(["Reading", "Paused"]);
    expect(upNext.map((b) => b.title)).toEqual(["First", "Second"]);
  });
});

describe("searchLogBooks", () => {
  const list = [
    book("Тіні забутих предків", { authors: ["Михайло Коцюбинський"] }),
    book("Забуті", { authors: ["Хтось"] }),
    book("Dune", { authors: ["Frank Herbert"], isbn: "9780441013593" }),
  ].map(toLogBook);

  it("matches every word in the title or author, ignoring case and accents", () => {
    expect(searchLogBooks(list, "коцюбинський тіні").map((b) => b.title)).toEqual(["Тіні забутих предків"]);
  });

  it("puts titles that start with the search first", () => {
    expect(searchLogBooks(list, "забут").map((b) => b.title)).toEqual(["Забуті", "Тіні забутих предків"]);
  });

  it("finds a book by its ISBN, with dashes", () => {
    expect(searchLogBooks(list, "978-0-441-01359-3").map((b) => b.title)).toEqual(["Dune"]);
  });

  it("returns nothing for an empty search", () => {
    expect(searchLogBooks(list, "  ")).toEqual([]);
  });
});
