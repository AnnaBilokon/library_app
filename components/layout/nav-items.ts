import {
  BarChart3,
  CircleUserRound,
  HandCoins,
  Heart,
  Layers,
  LayoutDashboard,
  Library,
  LibraryBig,
  PartyPopper,
  Settings,
  Sparkles,
  Sprout,
  Swords,
  Tags,
  UsersRound,
  type LucideIcon,
} from "lucide-react";

/** The main places: tabs on phones (with the Add button in the middle), links in the desktop top bar. */
export const NAV_ITEMS = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/library", label: "Library", icon: Library },
  { href: "/wishlist", label: "Wishlist", icon: Heart },
  { href: "/you", label: "You", icon: CircleUserRound },
] as const;

/** The Library's own sections, switched at the top of each of them. */
export const LIBRARY_SECTIONS = [
  { id: "books", href: "/library", label: "Books", icon: Library },
  { id: "series", href: "/series", label: "Series", icon: Layers },
  { id: "selling", href: "/sell", label: "Selling", icon: HandCoins },
] as const;

export type LibrarySection = (typeof LIBRARY_SECTIONS)[number]["id"];

/** The Wishlist's sections: books you want, and new releases from the publishers. */
export const WISHLIST_SECTIONS = [
  { id: "wishlist", href: "/wishlist", label: "Wishlist", icon: Heart },
  { id: "releases", href: "/releases", label: "Releases", icon: Sparkles },
] as const;

export type WishlistSection = (typeof WISHLIST_SECTIONS)[number]["id"];

export interface Section {
  id: string;
  href: string;
  label: string;
  icon: LucideIcon;
}

export interface HubLink {
  href: string;
  label: string;
  description: string;
  icon: LucideIcon;
  /** Shown only to catalog admins. */
  adminOnly?: boolean;
}

/** Everything that isn't an everyday task, grouped on the You page. */
export const YOU_GROUPS: { title: string; links: HubLink[] }[] = [
  {
    title: "My reading year",
    links: [
      { href: "/stats", label: "Stats", description: "Charts, genres, authors, money", icon: BarChart3 },
      { href: "/year-in-books", label: "Year in Books", description: "Your reading year as a story", icon: PartyPopper },
      { href: "/habits", label: "Reading habits", description: "Streaks, sessions and badges", icon: Sprout },
    ],
  },
  {
    title: "Just for fun",
    links: [
      { href: "/favorites", label: "Favourites", description: "The books you love", icon: Heart },
      { href: "/battle", label: "Book Battle", description: "Pick the best book of the year", icon: Swords },
      { href: "/surprise", label: "Surprise me", description: "Let chance pick your next book", icon: Sparkles },
    ],
  },
  {
    title: "My collection",
    links: [
      { href: "/series", label: "Series", description: "What's missing, what's next", icon: Layers },
      { href: "/series/authors", label: "Author collections", description: "Everything by the authors you collect", icon: UsersRound },
      { href: "/sell", label: "Selling", description: "Books to let go, and what sold", icon: HandCoins },
      { href: "/tags", label: "Tags", description: "Your own moods and themes", icon: Tags },
    ],
  },
  {
    title: "Account",
    links: [
      { href: "/settings", label: "Settings", description: "Look, library options, export", icon: Settings },
      { href: "/admin", label: "Catalog admin", description: "The shared catalog", icon: LibraryBig, adminOnly: true },
    ],
  },
];

const startsWithAny = (pathname: string, prefixes: string[]) => prefixes.some((p) => pathname === p || pathname.startsWith(`${p}/`));

/** Which main place a page belongs to, so its tab stays highlighted. */
export function isActive(href: string, pathname: string): boolean {
  switch (href) {
    // Stats is a tab of the Dashboard.
    case "/":
      return pathname === "/" || startsWithAny(pathname, ["/stats"]);
    // A book's page (and adding one), and the Series and Selling sections, are part of the Library.
    case "/library":
      return startsWithAny(pathname, ["/library", "/books", "/series", "/sell"]);
    // New releases is reached from the Wishlist.
    case "/wishlist":
      return startsWithAny(pathname, ["/wishlist", "/releases"]);
    case "/you":
      return startsWithAny(pathname, ["/you", "/year-in-books", "/habits", "/favorites", "/battle", "/surprise", "/tags", "/settings", "/admin"]);
    default:
      return startsWithAny(pathname, [href]);
  }
}
