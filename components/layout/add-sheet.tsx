"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { ArrowLeft, BookOpen, BookPlus, ChevronRight, CircleCheck, Heart, History, Loader2, NotebookPen, Plus, Search } from "lucide-react";
import { toast } from "sonner";
import { booksToLog, setBookStatus, updateProgress } from "@/app/actions/books";
import { BookCover } from "@/components/books/book-cover";
import { draftFrom, FinishDialog, parseDraft, ProgressBar, ProgressField, type ProgressDraft } from "@/components/books/reading-tools";
import { Button, buttonVariants } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { STATUS_LABEL } from "@/lib/books/labels";
import { logSuggestions, searchLogBooks, type LogBook } from "@/lib/books/log-reading";
import { progressInfo } from "@/lib/books/progress";
import { todayLocal } from "@/lib/dates";
import { cn } from "@/lib/utils";

type View = { name: "menu" } | { name: "log" } | { name: "book"; book: LogBook };

/**
 * The ➕: add a book to your Library or Wishlist, or log a reading of one you have — start it,
 * update your page, finish it — without first finding its page. A bottom sheet on phones (from
 * the tab bar), a side panel on desktop (from the top bar).
 */
export function AddSheet({ variant }: { variant: "tab" | "header" }) {
  const [open, setOpen] = useState(false);
  const [view, setView] = useState<View>({ name: "menu" });
  const [books, setBooks] = useState<LogBook[] | null>(null);
  const [loading, startLoading] = useTransition();

  const onOpenChange = (next: boolean) => {
    setOpen(next);
    // Start over each time, with a fresh book list (statuses change as you read).
    if (next) {
      setView({ name: "menu" });
      setBooks(null);
    }
  };
  const close = () => setOpen(false);

  const showLog = () => {
    setView({ name: "log" });
    if (books) return;
    startLoading(async () => {
      const r = await booksToLog();
      if (r.ok) setBooks(r.data);
      else toast.error(r.error);
    });
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetTrigger
        render={
          variant === "tab" ? (
            <button
              type="button"
              aria-label="Add a book or log a reading"
              className="grid size-12 place-items-center rounded-full bg-primary text-primary-foreground shadow-md transition-transform active:scale-95 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
            />
          ) : (
            <Button className="h-9 rounded-full px-4 max-md:hidden" />
          )
        }
      >
        <Plus className={variant === "tab" ? "size-6" : undefined} aria-hidden />
        {variant === "header" && "Add"}
      </SheetTrigger>
      <SheetContent
        side={variant === "tab" ? "bottom" : "right"}
        className={cn(
          "gap-0 overflow-y-auto",
          variant === "tab" ? "max-h-[88svh] rounded-t-3xl pb-[max(1rem,env(safe-area-inset-bottom))]" : "w-full sm:max-w-md",
        )}
      >
        {view.name === "menu" && <Menu onNavigate={close} onLog={showLog} />}
        {view.name === "log" && (
          <Picker books={books} loading={loading} onBack={() => setView({ name: "menu" })} onPick={(book) => setView({ name: "book", book })} />
        )}
        {view.name === "book" && <BookActions book={view.book} onBack={() => setView({ name: "log" })} onDone={close} />}
      </SheetContent>
    </Sheet>
  );
}

// ───────────────────────── the three choices ─────────────────────────

function Menu({ onNavigate, onLog }: { onNavigate: () => void; onLog: () => void }) {
  return (
    <>
      <SheetHeader className="pr-12">
        <SheetTitle className="font-heading text-xl">Add</SheetTitle>
        <SheetDescription>A new book, or a reading of one you have.</SheetDescription>
      </SheetHeader>
      <ul className="flex flex-col gap-2 px-4 pb-4">
        <li>
          <Choice
            href="/books/new"
            onClick={onNavigate}
            icon={BookPlus}
            label="Add to my library"
            description="Search the catalog or online, or scan the barcode"
          />
        </li>
        <li>
          <Choice href="/books/new?wishlist=1" onClick={onNavigate} icon={Heart} label="Add to my wishlist" description="A book you'd like to get" />
        </li>
        <li>
          <Choice onClick={onLog} icon={NotebookPen} label="Log a reading" description="Start a book, update your page, or finish it" />
        </li>
      </ul>
    </>
  );
}

const rowClass =
  "flex min-h-16 w-full items-center gap-3 rounded-2xl bg-card px-4 py-3 text-left ring-1 ring-foreground/10 transition-colors hover:bg-muted/60 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none";

function Choice({
  href,
  onClick,
  icon: Icon,
  label,
  description,
}: {
  href?: string;
  onClick: () => void;
  icon: typeof Plus;
  label: string;
  description: string;
}) {
  const body = (
    <>
      <span className="grid size-10 shrink-0 place-items-center rounded-full bg-highlight text-highlight-foreground">
        <Icon className="size-5" aria-hidden />
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="font-medium">{label}</span>
        <span className="text-sm text-muted-foreground">{description}</span>
      </span>
      <ChevronRight className="size-4 shrink-0 text-muted-foreground" aria-hidden />
    </>
  );
  return href ? (
    <Link href={href} onClick={onClick} className={rowClass}>
      {body}
    </Link>
  ) : (
    <button type="button" onClick={onClick} className={rowClass}>
      {body}
    </button>
  );
}

function BackHeader({ onBack, title, description }: { onBack: () => void; title: string; description?: string }) {
  return (
    <SheetHeader className="flex-row items-center gap-2 pr-12">
      <Button variant="ghost" size="icon-sm" className="rounded-full" onClick={onBack} aria-label="Back">
        <ArrowLeft aria-hidden />
      </Button>
      <div className="flex min-w-0 flex-col gap-0.5">
        <SheetTitle className="truncate font-heading text-xl">{title}</SheetTitle>
        {description && <SheetDescription className="truncate">{description}</SheetDescription>}
      </div>
    </SheetHeader>
  );
}

// ───────────────────────── pick a book ─────────────────────────

function Picker({ books, loading, onBack, onPick }: { books: LogBook[] | null; loading: boolean; onBack: () => void; onPick: (b: LogBook) => void }) {
  const [q, setQ] = useState("");
  const searching = q.trim().length > 0;
  const { reading, upNext } = books ? logSuggestions(books) : { reading: [], upNext: [] };
  const results = books && searching ? searchLogBooks(books, q) : [];

  return (
    <>
      <BackHeader onBack={onBack} title="Log a reading" description="Which book?" />
      <div className="flex flex-col gap-5 px-4 pb-4">
        <label className="relative">
          <span className="sr-only">Search your books</span>
          <Search className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Title, author or ISBN"
            className="h-12 w-full rounded-full bg-muted pr-4 pl-11 text-base outline-none placeholder:text-muted-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
          />
        </label>

        {!books ? (
          <p className="flex items-center gap-2 text-sm text-muted-foreground" aria-live="polite">
            {loading && <Loader2 className="size-4 animate-spin" aria-hidden />}
            {loading ? "Loading your books…" : "Couldn't load your books."}
          </p>
        ) : searching ? (
          results.length > 0 ? (
            <BookList books={results} onPick={onPick} label="Matching books" />
          ) : (
            <p className="text-sm text-muted-foreground">No book in your library matches “{q.trim()}”.</p>
          )
        ) : (
          <>
            {reading.length > 0 && <BookList books={reading} onPick={onPick} label="Reading now" />}
            {upNext.length > 0 && <BookList books={upNext} onPick={onPick} label="Up next" />}
            {reading.length === 0 && upNext.length === 0 && <p className="text-sm text-muted-foreground">Search for the book you want to log.</p>}
          </>
        )}
      </div>
    </>
  );
}

function BookList({ books, onPick, label }: { books: LogBook[]; onPick: (b: LogBook) => void; label: string }) {
  return (
    <section aria-label={label} className="flex flex-col gap-2">
      <h3 className="text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">{label}</h3>
      <ul className="flex flex-col gap-1">
        {books.map((b) => {
          const info = progressInfo(b.readings[0], b.pages);
          return (
            <li key={b.id}>
              <button
                type="button"
                onClick={() => onPick(b)}
                className="flex w-full items-center gap-3 rounded-xl p-2 text-left hover:bg-muted/60 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
              >
                <BookCover title={b.title} authors={b.authors} src={b.coverSrc} lang={b.language} sizes="40px" compact className="w-10 shrink-0" />
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate font-medium" lang={b.language}>
                    {b.title}
                  </span>
                  <span className="truncate text-sm text-muted-foreground">
                    {[b.authors.join(", "), STATUS_LABEL[b.status], info?.percent !== undefined ? `${info.percent}%` : null].filter(Boolean).join(" · ")}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

// ───────────────────────── what to log ─────────────────────────

function BookActions({ book, onBack, onDone }: { book: LogBook; onBack: () => void; onDone: () => void }) {
  const [finishOpen, setFinishOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  const inProgress = book.status === "reading" || book.status === "paused";

  const startReading = () =>
    startTransition(async () => {
      const r = await setBookStatus(book.id, "reading", todayLocal());
      if (!r.ok) return void toast.error(r.error);
      toast.success(book.status === "paused" ? "Back to reading" : `Reading “${book.title}” from today`);
      onDone();
    });

  const startLabel =
    book.status === "paused" ? "Continue reading" : book.status === "finished" ? "Read it again, from today" : book.status === "abandoned" ? "Try again, from today" : "Start reading today";

  return (
    <>
      <BackHeader onBack={onBack} title={book.title} description={[book.authors.join(", "), STATUS_LABEL[book.status]].filter(Boolean).join(" · ")} />
      <div className="flex flex-col gap-3 px-4 pb-4">
        {book.status === "reading" && <ProgressForm book={book} onDone={onDone} />}
        {(!inProgress || book.status === "paused") && (
          <Button size="lg" className="h-12 justify-start rounded-2xl px-4 text-base" onClick={startReading} disabled={pending}>
            {pending ? <Loader2 className="animate-spin" aria-hidden /> : <BookOpen aria-hidden />}
            {startLabel}
          </Button>
        )}
        {book.status !== "finished" && (
          <Button variant="outline" size="lg" className="h-12 justify-start rounded-2xl px-4 text-base" onClick={() => setFinishOpen(true)}>
            <CircleCheck aria-hidden />
            {inProgress ? "I finished it" : "I've read it (dates and rating)"}
          </Button>
        )}
        <Link
          href={`/books/${book.id}#reading-history`}
          onClick={onDone}
          className={buttonVariants({ variant: "ghost", size: "lg", className: "h-12 justify-start rounded-2xl px-4 text-base" })}
        >
          <History aria-hidden />
          Add a past reading on the book&rsquo;s page
        </Link>
      </div>
      <FinishDialog book={book} open={finishOpen} onOpenChange={setFinishOpen} onDone={onDone} />
    </>
  );
}

function ProgressForm({ book, onDone }: { book: LogBook; onDone: () => void }) {
  const open = book.readings[0];
  const info = progressInfo(open, book.pages);
  const [draft, setDraft] = useState<ProgressDraft>(() => draftFrom(open, Boolean(book.pages)));
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const save = () => {
    const parsed = parseDraft(draft);
    if (!parsed.ok || !parsed.progress) return setError(parsed.ok ? "Enter a page or a percentage." : parsed.error);
    setError(null);
    startTransition(async () => {
      const r = await updateProgress(book.id, parsed.progress, todayLocal());
      if (!r.ok) return void toast.error(r.error);
      toast.success("Progress saved");
      onDone();
    });
  };

  return (
    <form
      className="flex flex-col gap-3 rounded-2xl bg-muted/50 p-4"
      onSubmit={(e) => {
        e.preventDefault();
        save();
      }}
    >
      {info && (
        <div className="flex flex-col gap-1.5">
          <ProgressBar percent={info.percent ?? 0} className="h-2 bg-background" />
          <span className="text-xs text-muted-foreground tabular-nums">Now: {info.percent !== undefined ? `${info.percent}%` : info.label}</span>
        </div>
      )}
      <ProgressField draft={draft} onChange={setDraft} totalPages={book.pages} label="I'm at" />
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      <Button type="submit" className="h-11 self-start rounded-full px-5" disabled={pending}>
        {pending && <Loader2 className="animate-spin" aria-hidden />}
        Save progress
      </Button>
    </form>
  );
}
