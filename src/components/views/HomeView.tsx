import React, {useMemo, useState} from 'react';
import {
  ArrowRight,
  BookOpen,
  Flame,
  Heart,
  NotebookPen,
  Plus,
  Quote as QuoteIcon,
} from 'lucide-react';
import {Book, NavSection} from '../../types';
import {useBookhaven} from '../../context/BookhavenContext';
import {computeReadingStats} from '../../lib/stats';
import {formatReadableDate, getLocalDateString} from '../../lib/dates';
import {HERO_READING_ROOM_IMAGE} from '../../data/demoData';
import {BookCover} from '../ui/BookCover';
import {StarRating} from '../ui/StarRating';
import {EmptyState} from '../ui/EmptyState';

interface HomeViewProps {
  onSelectBook: (book: Book) => void;
  onNavigate: (section: NavSection) => void;
  onOpenAddBook: () => void;
  onOpenNewJournal: () => void;
  onOpenNewQuote: () => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  onSelectBook,
  onNavigate,
  onOpenAddBook,
  onOpenNewJournal,
  onOpenNewQuote,
}) => {
  const {state, t, updateBookProgress, toggleBookFavorite} = useBookhaven();
  const [quickPage, setQuickPage] = useState<string>('');
  const [editingHeroId, setEditingHeroId] = useState<string | null>(null);

  const stats = useMemo(
    () => computeReadingStats(state.books, state.readingLogs, state.settings.language),
    [state.books, state.readingLogs, state.settings.language]
  );

  const greeting = useMemo(() => {
    const hour = new Date().getHours();
    if (hour < 12) return t.home.greetingMorning;
    if (hour < 18) return t.home.greetingAfternoon;
    return t.home.greetingEvening;
  }, [t.home]);

  const currentBooks = useMemo(
    () => state.books.filter((b) => b.status === 'currently_reading'),
    [state.books]
  );

  const featuredBook = currentBooks[0] || null;

  const recentlyAdded = useMemo(
    () => [...state.books].sort((a, b) => b.dateAdded.localeCompare(a.dateAdded)).slice(0, 6),
    [state.books]
  );

  const favoriteBooks = useMemo(
    () => state.books.filter((b) => b.isFavorite).slice(0, 4),
    [state.books]
  );

  const recentJournal = useMemo(
    () => [...state.journal].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 2),
    [state.journal]
  );

  const quoteOfTheDay = useMemo(() => {
    if (state.quotes.length === 0) return null;
    const todayStr = getLocalDateString();
    let hash = 0;
    for (let i = 0; i < todayStr.length; i += 1) {
      hash = (hash * 31 + todayStr.charCodeAt(i)) >>> 0;
    }
    return state.quotes[hash % state.quotes.length];
  }, [state.quotes]);

  const goalPct =
    state.settings.goals.enabled &&
    state.settings.goals.yearlyBooksTarget &&
    state.settings.goals.yearlyBooksTarget > 0
      ? Math.min(
          100,
          Math.round((stats.completedThisYear / state.settings.goals.yearlyBooksTarget) * 100)
        )
      : null;

  const handleHeroProgressSave = (book: Book) => {
    const num = Math.max(0, Number(quickPage) || 0);
    updateBookProgress(book.id, num);
    setEditingHeroId(null);
  };

  return (
    <div className="space-y-10">
      {/* Greeting Header */}
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium text-[#8E7142] dark:text-[#DFC9A1]">
            {formatReadableDate(getLocalDateString(), state.settings.language)}
          </p>
          <h1 className="font-display mt-1 text-3xl font-semibold tracking-tight text-[#111B2E] dark:text-[#F4EFE7] sm:text-4xl">
            {greeting}, {state.profile.displayName || 'Reader'}
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenNewJournal}
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#111B2E]/15 bg-[#FDFBF8] px-3.5 text-xs font-medium text-[#111B2E] transition-colors hover:bg-[#111B2E]/5 dark:border-[#F4EFE7]/15 dark:bg-[#121B2B] dark:text-[#F4EFE7] dark:hover:bg-[#F4EFE7]/8 whitespace-nowrap"
          >
            <NotebookPen className="h-3.5 w-3.5" />
            {t.home.quickJournal}
          </button>
          <button
            type="button"
            onClick={onOpenNewQuote}
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#111B2E]/15 bg-[#FDFBF8] px-3.5 text-xs font-medium text-[#111B2E] transition-colors hover:bg-[#111B2E]/5 dark:border-[#F4EFE7]/15 dark:bg-[#121B2B] dark:text-[#F4EFE7] dark:hover:bg-[#F4EFE7]/8 whitespace-nowrap"
          >
            <QuoteIcon className="h-3.5 w-3.5" />
            {t.home.quickQuote}
          </button>
        </div>
      </header>

      {/* Editorial Hero — Featured Reading Room & Primary Active Book */}
      <section className="relative overflow-hidden rounded-2xl bg-[#111B2E] text-[#FAF7F2]">
        <img
          src={HERO_READING_ROOM_IMAGE}
          alt="Quiet reading room"
          referrerPolicy="no-referrer"
          className="absolute inset-0 h-full w-full object-cover object-center opacity-50"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#0B111C]/94 via-[#111B2E]/82 to-[#111B2E]/40"
        />

        <div className="relative grid grid-cols-1 items-center gap-6 p-6 sm:p-8 md:grid-cols-[1fr_auto]">
          {featuredBook ? (
            <>
              <div className="max-w-xl space-y-4">
                <p className="text-xs font-medium tracking-wide text-[#DFC9A1]">
                  {t.home.continueReading}
                  {featuredBook.genre && (
                    <>
                      <span aria-hidden="true" className="mx-2 opacity-60">
                        ·
                      </span>
                      {featuredBook.genre}
                    </>
                  )}
                </p>
                <button
                  type="button"
                  onClick={() => onSelectBook(featuredBook)}
                  className="text-left focus:outline-none"
                >
                  <h2 className="font-serif-editorial text-2xl font-semibold leading-tight text-[#FAF6EE] hover:underline sm:text-3xl lg:text-4xl">
                    {featuredBook.title}
                  </h2>
                  <p className="mt-1 text-sm text-[#FAF7F2]/80">{featuredBook.author}</p>
                </button>

                {/* Progress bar */}
                <div className="max-w-md space-y-2 pt-1">
                  <div className="flex items-center justify-between text-xs text-[#FAF7F2]/85 tabular-nums">
                    <span>
                      {featuredBook.currentPage} / {featuredBook.totalPages || '?'} {t.common.pages}
                    </span>
                    <span className="font-display font-semibold text-[#DFC9A1]">
                      {featuredBook.totalPages > 0
                        ? Math.min(
                            100,
                            Math.round((featuredBook.currentPage / featuredBook.totalPages) * 100)
                          )
                        : 0}
                      %
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/20">
                    <div
                      className="h-full rounded-full bg-[#C6A979] transition-all duration-300"
                      style={{
                        width: `${
                          featuredBook.totalPages > 0
                            ? Math.min(
                                100,
                                Math.round(
                                  (featuredBook.currentPage / featuredBook.totalPages) * 100
                                )
                              )
                            : 0
                        }%`,
                      }}
                    />
                  </div>
                </div>

                {/* Quick progress update */}
                <div className="flex flex-wrap items-center gap-2.5 pt-1">
                  {editingHeroId === featuredBook.id ? (
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        min={0}
                        max={featuredBook.totalPages || undefined}
                        value={quickPage}
                        onChange={(e) => setQuickPage(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleHeroProgressSave(featuredBook);
                        }}
                        className="h-10 w-24 rounded-lg border border-white/25 bg-black/30 px-3 text-sm text-white tabular-nums focus:border-[#C6A979] focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => handleHeroProgressSave(featuredBook)}
                        className="h-10 rounded-lg bg-[#C6A979] px-4 text-xs font-semibold text-[#0B111C] hover:bg-[#DFC9A1]"
                      >
                        {t.common.save}
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingHeroId(null)}
                        className="h-10 rounded-lg px-3 text-xs font-medium text-[#FAF7F2]/80 hover:text-white"
                      >
                        {t.common.cancel}
                      </button>
                    </div>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          setQuickPage(String(featuredBook.currentPage));
                          setEditingHeroId(featuredBook.id);
                        }}
                        className="inline-flex h-10 items-center rounded-lg bg-[#C6A979] px-4 text-xs font-semibold text-[#0B111C] transition-colors hover:bg-[#DFC9A1]"
                      >
                        {t.home.updateProgress}
                      </button>
                      <button
                        type="button"
                        onClick={() => onSelectBook(featuredBook)}
                        className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-white/25 px-4 text-xs font-medium text-[#FAF7F2] transition-colors hover:bg-white/10"
                      >
                        {t.bookDetail.metadata}
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </>
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={() => onSelectBook(featuredBook)}
                className="hidden md:block shrink-0 transition-transform duration-200 hover:-translate-y-1"
              >
                <BookCover
                  title={featuredBook.title}
                  author={featuredBook.author}
                  coverUrl={featuredBook.coverUrl}
                  palette={featuredBook.coverPalette}
                  className="w-36 lg:w-40"
                />
              </button>
            </>
          ) : (
            <div className="max-w-lg space-y-3 py-4">
              <h2 className="font-serif-editorial text-2xl font-semibold sm:text-3xl">
                {t.home.noCurrentBooks}
              </h2>
              <p className="text-sm leading-relaxed text-[#FAF7F2]/80">
                {t.home.noCurrentBooksDesc}
              </p>
              <button
                type="button"
                onClick={onOpenAddBook}
                className="mt-2 inline-flex h-10 items-center gap-2 rounded-lg bg-[#C6A979] px-5 text-xs font-semibold text-[#0B111C] hover:bg-[#DFC9A1]"
              >
                <Plus className="h-4 w-4" />
                {t.nav.addBook}
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Library Overview Stats Strip */}
      <section aria-label={t.home.overview}>
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          <div className="rounded-xl border border-[#111B2E]/10 bg-[#FDFBF8] p-4 dark:border-[#F4EFE7]/10 dark:bg-[#121B2B] sm:p-5">
            <p className="text-xs font-medium text-[#111B2E]/60 dark:text-[#F4EFE7]/60">
              {t.home.totalBooks}
            </p>
            <p className="font-display mt-2 text-3xl font-semibold tabular-nums">
              {stats.totalBooks}
            </p>
          </div>
          <div className="rounded-xl border border-[#111B2E]/10 bg-[#FDFBF8] p-4 dark:border-[#F4EFE7]/10 dark:bg-[#121B2B] sm:p-5">
            <p className="text-xs font-medium text-[#111B2E]/60 dark:text-[#F4EFE7]/60">
              {t.home.completedBooks}
            </p>
            <p className="font-display mt-2 text-3xl font-semibold tabular-nums">
              {stats.completedBooks}
            </p>
          </div>
          <div className="rounded-xl border border-[#111B2E]/10 bg-[#FDFBF8] p-4 dark:border-[#F4EFE7]/10 dark:bg-[#121B2B] sm:p-5">
            <p className="text-xs font-medium text-[#111B2E]/60 dark:text-[#F4EFE7]/60">
              {t.home.pagesRead}
            </p>
            <p className="font-display mt-2 text-3xl font-semibold tabular-nums">
              {stats.totalPagesRead.toLocaleString()}
            </p>
          </div>
          <div className="rounded-xl border border-[#111B2E]/10 bg-[#FDFBF8] p-4 dark:border-[#F4EFE7]/10 dark:bg-[#121B2B] sm:p-5">
            <p className="flex items-center gap-1.5 text-xs font-medium text-[#111B2E]/60 dark:text-[#F4EFE7]/60">
              <Flame className="h-3.5 w-3.5 text-[#C6A979]" />
              {t.home.readingStreak}
            </p>
            <p className="font-display mt-2 text-3xl font-semibold tabular-nums">
              {stats.streak.currentStreak}
              <span className="ml-1.5 font-sans text-xs font-normal text-[#111B2E]/55 dark:text-[#F4EFE7]/55">
                {stats.streak.currentStreak === 1 ? t.home.day : t.home.days}
              </span>
            </p>
          </div>
        </div>

        {/* Gentle streak line + status summary + optional yearly goal */}
        <div className="mt-3 flex flex-col gap-2 text-xs text-[#111B2E]/65 dark:text-[#F4EFE7]/65 sm:flex-row sm:items-center sm:justify-between">
          <p>
            {t.status.unread}: <strong className="tabular-nums">{stats.unreadBooks}</strong>
            <span aria-hidden="true" className="mx-2 opacity-50">
              ·
            </span>
            {t.status.currently_reading}: <strong className="tabular-nums">{stats.currentlyReading}</strong>
            <span aria-hidden="true" className="mx-2 opacity-50">
              ·
            </span>
            {t.status.completed}: <strong className="tabular-nums">{stats.completedBooks}</strong>
            <span aria-hidden="true" className="mx-2 opacity-50">
              ·
            </span>
            {t.home.longestStreak}: <strong className="tabular-nums">{stats.streak.longestStreak}</strong>{' '}
            {stats.streak.longestStreak === 1 ? t.home.day : t.home.days}
          </p>
          {goalPct !== null && (
            <button
              type="button"
              onClick={() => onNavigate('statistics')}
              className="inline-flex items-center gap-2 font-medium text-[#223F35] hover:underline dark:text-[#DFC9A1] whitespace-nowrap"
            >
              <span>
                {t.home.goalProgress}:{' '}
                <strong className="tabular-nums">
                  {stats.completedThisYear}/{state.settings.goals.yearlyBooksTarget}
                </strong>{' '}
                ({goalPct}%)
              </span>
            </button>
          )}
        </div>
      </section>

      {/* Quote of the Day */}
      {quoteOfTheDay && (
        <section className="border-y border-[#111B2E]/10 py-10 dark:border-[#F4EFE7]/10">
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-xs font-medium tracking-[0.12em] text-[#8E7142] dark:text-[#DFC9A1]">
              {t.home.quoteOfTheDay}
            </p>
            <blockquote className="font-serif-editorial mt-4 text-2xl italic leading-[1.38] text-[#111B2E] dark:text-[#F4EFE7] sm:text-3xl">
              “{quoteOfTheDay.text}”
            </blockquote>
            <div className="mx-auto mt-5 h-px w-10 bg-[#C49B9E]/65" />
            <p className="mt-3.5 text-xs tracking-[0.04em] text-[#6F6358] dark:text-[#A59789]">
              {quoteOfTheDay.author}
              {quoteOfTheDay.bookTitle && (
                <>
                  <span aria-hidden="true" className="mx-2 opacity-50">
                    ·
                  </span>
                  <span className="italic">{quoteOfTheDay.bookTitle}</span>
                </>
              )}
            </p>
          </div>
        </section>
      )}

      {/* Currently Reading Shelf (when more than 1) */}
      {currentBooks.length > 1 && (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-semibold tracking-tight">
              {t.home.currentlyReading}
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('library')}
              className="text-xs font-medium text-[#8E7142] hover:underline dark:text-[#DFC9A1]"
            >
              {t.home.viewAll}
            </button>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {currentBooks.map((book) => {
              const pct =
                book.totalPages > 0
                  ? Math.min(100, Math.round((book.currentPage / book.totalPages) * 100))
                  : 0;
              return (
                <div
                  key={book.id}
                  onClick={() => onSelectBook(book)}
                  className="flex cursor-pointer gap-4 rounded-xl border border-[#111B2E]/10 bg-[#FDFBF8] p-4 transition-colors hover:border-[#C6A979]/50 dark:border-[#F4EFE7]/10 dark:bg-[#121B2B]"
                >
                  <BookCover
                    title={book.title}
                    author={book.author}
                    coverUrl={book.coverUrl}
                    palette={book.coverPalette}
                    size="sm"
                    className="w-16 shrink-0"
                  />
                  <div className="flex min-w-0 flex-1 flex-col justify-between">
                    <div>
                      <h3 className="font-serif-editorial truncate text-base font-semibold">
                        {book.title}
                      </h3>
                      <p className="truncate text-xs text-[#111B2E]/65 dark:text-[#F4EFE7]/65">
                        {book.author}
                      </p>
                    </div>
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-[11px] tabular-nums text-[#111B2E]/65 dark:text-[#F4EFE7]/65">
                        <span>
                          {book.currentPage}/{book.totalPages || '?'} {t.common.pages}
                        </span>
                        <span className="font-medium text-[#223F35] dark:text-[#DFC9A1]">
                          {pct}%
                        </span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#111B2E]/10 dark:bg-[#F4EFE7]/10">
                        <div
                          className="h-full rounded-full bg-[#223F35] dark:bg-[#C6A979]"
                          style={{width: `${pct}%`}}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Recently Added */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-semibold tracking-tight">
            {t.home.recentlyAdded}
          </h2>
          {state.books.length > 0 && (
            <button
              type="button"
              onClick={() => onNavigate('library')}
              className="text-xs font-medium text-[#8E7142] hover:underline dark:text-[#DFC9A1]"
            >
              {t.home.viewAll}
            </button>
          )}
        </div>

        {recentlyAdded.length === 0 ? (
          <EmptyState
            icon={BookOpen}
            title={t.library.emptyTitle}
            description={t.library.emptyDesc}
            action={
              <button
                type="button"
                onClick={onOpenAddBook}
                className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#111B2E] px-5 text-sm font-medium text-[#FAF7F2] dark:bg-[#C6A979] dark:text-[#0B111C]"
              >
                <Plus className="h-4 w-4" />
                {t.nav.addBook}
              </button>
            }
          />
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {recentlyAdded.map((book) => (
              <div key={book.id} className="group flex flex-col">
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => onSelectBook(book)}
                    className="block w-full transition-transform duration-200 group-hover:-translate-y-1"
                  >
                    <BookCover
                      title={book.title}
                      author={book.author}
                      coverUrl={book.coverUrl}
                      palette={book.coverPalette}
                    />
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleBookFavorite(book.id)}
                    aria-label={t.common.favorite}
                    className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-[#0B111C]/55 text-white opacity-90 backdrop-blur-sm transition-opacity hover:opacity-100"
                  >
                    <Heart
                      className={`h-3.5 w-3.5 ${
                        book.isFavorite ? 'fill-[#C6A979] text-[#C6A979]' : ''
                      }`}
                    />
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectBook(book)}
                  className="mt-2.5 text-left"
                >
                  <p className="truncate text-sm font-semibold group-hover:text-[#8E7142] dark:group-hover:text-[#DFC9A1]">
                    {book.title}
                  </p>
                  <p className="truncate text-xs text-[#111B2E]/60 dark:text-[#F4EFE7]/60">
                    {book.author}
                  </p>
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Two-Column Editorial Highlights: Journal + Collections & Favorites */}
      <div className="grid grid-cols-1 gap-8 border-t border-[#111B2E]/10 pt-8 dark:border-[#F4EFE7]/10 lg:grid-cols-2">
        {/* Recent Journal */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-semibold tracking-tight">
              {t.home.recentJournal}
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('journal')}
              className="text-xs font-medium text-[#8E7142] hover:underline dark:text-[#DFC9A1]"
            >
              {t.home.viewAll}
            </button>
          </div>
          {recentJournal.length === 0 ? (
            <p className="text-sm text-[#111B2E]/60 dark:text-[#F4EFE7]/60">
              {t.journal.emptyDesc}
            </p>
          ) : (
            <div className="divide-y divide-[#111B2E]/10 dark:divide-[#F4EFE7]/10">
              {recentJournal.map((entry) => {
                const linkedBook = entry.bookId
                  ? state.books.find((b) => b.id === entry.bookId)
                  : undefined;
                return (
                  <article key={entry.id} className="py-4 first:pt-0">
                    <p className="text-xs text-[#111B2E]/55 dark:text-[#F4EFE7]/55">
                      {formatReadableDate(entry.date, state.settings.language)}
                      {linkedBook && (
                        <>
                          <span aria-hidden="true" className="mx-2 opacity-50">
                            ·
                          </span>
                          <span className="italic">{linkedBook.title}</span>
                        </>
                      )}
                    </p>
                    <h3 className="mt-1 font-medium">{entry.title}</h3>
                    <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-[#111B2E]/70 dark:text-[#F4EFE7]/70">
                      {entry.content}
                    </p>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* Collections & Favorites */}
        <section className="space-y-6">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-semibold tracking-tight">
                {t.home.customCollections}
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('collections')}
                className="text-xs font-medium text-[#8E7142] hover:underline dark:text-[#DFC9A1]"
              >
                {t.home.viewAll}
              </button>
            </div>
            {state.collections.length === 0 ? (
              <p className="text-sm text-[#111B2E]/60 dark:text-[#F4EFE7]/60">
                {t.collections.emptyDesc}
              </p>
            ) : (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {state.collections.slice(0, 4).map((col) => (
                  <button
                    key={col.id}
                    type="button"
                    onClick={() => onNavigate('collections')}
                    className="flex flex-col rounded-xl border border-[#111B2E]/10 bg-[#FDFBF8] p-4 text-left transition-colors hover:border-[#C6A979]/50 dark:border-[#F4EFE7]/10 dark:bg-[#121B2B]"
                  >
                    <span className="font-display text-sm font-semibold">{col.name}</span>
                    <span className="mt-1 text-xs tabular-nums text-[#111B2E]/60 dark:text-[#F4EFE7]/60">
                      {col.bookIds.length}{' '}
                      {col.bookIds.length === 1 ? t.common.book : t.common.books}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {favoriteBooks.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-base font-semibold">
                  {t.home.favoriteBooks}
                </h2>
                <button
                  type="button"
                  onClick={() => onNavigate('favorites')}
                  className="text-xs font-medium text-[#8E7142] hover:underline dark:text-[#DFC9A1]"
                >
                  {t.home.viewAll}
                </button>
              </div>
              <div className="divide-y divide-[#111B2E]/10 dark:divide-[#F4EFE7]/10">
                {favoriteBooks.slice(0, 3).map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => onSelectBook(b)}
                    className="flex w-full items-center justify-between gap-3 py-2.5 text-left transition-colors hover:text-[#8E7142] dark:hover:text-[#DFC9A1]"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-serif-editorial text-sm font-semibold">
                        {b.title}
                      </p>
                      <p className="truncate text-xs text-[#111B2E]/60 dark:text-[#F4EFE7]/60">
                        {b.author}
                      </p>
                    </div>
                    <StarRating value={b.rating} size="sm" readOnly />
                  </button>
                ))}
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
