import { describe, expect, it } from "vitest";
import { isActive, NAV_ITEMS, YOU_GROUPS } from "./nav-items";

const activeTab = (pathname: string) => NAV_ITEMS.filter((i) => isActive(i.href, pathname)).map((i) => i.label);

describe("isActive", () => {
  it.each([
    ["/", "Dashboard"],
    ["/stats", "Dashboard"],
    ["/library", "Library"],
    ["/books/abc", "Library"],
    ["/series", "Library"],
    ["/series/authors", "Library"],
    ["/sell", "Library"],
    ["/wishlist", "Wishlist"],
    ["/releases", "Wishlist"],
    ["/you", "You"],
    ["/favorites", "You"],
    ["/battle", "You"],
    ["/surprise", "You"],
    ["/habits", "You"],
    ["/year-in-books", "You"],
    ["/tags", "You"],
    ["/settings", "You"],
    ["/admin/import", "You"],
  ])("%s lights up exactly %s", (pathname, label) => {
    expect(activeTab(pathname)).toEqual([label]);
  });

  it("lights up no tab while adding a book (the Add button is current)", () => {
    expect(activeTab("/books/new")).toEqual([]);
  });

  it("does not match a page that only shares a prefix", () => {
    expect(isActive("/sell", "/seller")).toBe(false);
  });
});

describe("YOU_GROUPS", () => {
  it("links every page only once", () => {
    const hrefs = YOU_GROUPS.flatMap((g) => g.links.map((l) => l.href));
    expect(new Set(hrefs).size).toBe(hrefs.length);
  });
});
