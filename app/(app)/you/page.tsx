import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { YOU_GROUPS, type HubLink } from "@/components/layout/nav-items";
import { requireUser } from "@/lib/auth";

export const metadata: Metadata = { title: "You" };

/**
 * Everything that isn't an everyday task, in one place: stats, the fun pages, your collection,
 * settings. The page is static, so it shows instantly; only the admin link waits for the session.
 */
export default function YouPage() {
  return (
    <main className="mx-auto flex w-full max-w-screen-lg flex-col gap-8 px-4 pt-6 pb-12 md:px-8 md:pt-10">
      <PageHeader eyebrow="Everything else" title="You" />
      {YOU_GROUPS.map((group) => (
        <section key={group.title} aria-labelledby={`you-${group.title}`} className="flex flex-col gap-3">
          <h2 id={`you-${group.title}`} className="text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">
            {group.title}
          </h2>
          <ul className="grid gap-2 sm:grid-cols-2">
            {group.links.map((link) =>
              link.adminOnly ? (
                <Suspense key={link.href} fallback={null}>
                  <AdminOnly link={link} />
                </Suspense>
              ) : (
                <HubItem key={link.href} link={link} />
              ),
            )}
          </ul>
        </section>
      ))}
    </main>
  );
}

async function AdminOnly({ link }: { link: HubLink }) {
  const user = await requireUser();
  return user.isAdmin ? <HubItem link={link} /> : null;
}

function HubItem({ link: { href, label, description, icon: Icon } }: { link: HubLink }) {
  return (
    <li>
      <Link
        href={href}
        className="flex min-h-16 items-center gap-3 rounded-2xl bg-card px-4 py-3 ring-1 ring-foreground/10 transition-colors hover:bg-muted/60 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
      >
        <span className="grid size-10 shrink-0 place-items-center rounded-full bg-highlight text-highlight-foreground">
          <Icon className="size-5" aria-hidden />
        </span>
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="font-medium">{label}</span>
          <span className="truncate text-sm text-muted-foreground">{description}</span>
        </span>
        <ChevronRight className="size-4 shrink-0 text-muted-foreground" aria-hidden />
      </Link>
    </li>
  );
}
