import { describe, expect, it } from "vitest";
import type { Book } from "@/lib/types";
import { releasesRowParts } from "./row";

const wish = (title: string, releaseDate: string) => ({ id: title, title, wanted: true, releaseDate }) as unknown as Book;
const today = "2026-12-27";

describe("releasesRowParts", () => {
  it("says nothing when nothing is new", () => {
    expect(releasesRowParts(0, [], today)).toEqual([]);
  });

  it("counts new picks", () => {
    expect(releasesRowParts(1, [], today)).toEqual(["1 new pick for you"]);
    expect(releasesRowParts(3, [], today)).toEqual(["3 new picks for you"]);
  });

  it("counts wishlist books out in the last week and coming this week, not further", () => {
    const books = [wish("Out today", "2026-12-27"), wish("Out last week", "2026-12-21"), wish("Soon", "2027-01-02"), wish("Later", "2027-01-20"), wish("Long ago", "2026-11-01")];
    expect(releasesRowParts(2, books, today)).toEqual(["2 new picks for you", "2 just out", "1 out this week"]);
  });
});
