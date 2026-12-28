import React, {useMemo, useState} from 'react';
import {
  ArrowUpDown,
  BookOpen,
  Heart,
  LayoutGrid,
  List,
  Plus,
  ScanBarcode,
  Search,
  ShoppingBag,
  SlidersHorizontal,
} from 'lucide-react';
import {Book, READING_STATUS_ORDER, ReadingStatus} from '../../types';
import {useBookhaven} from '../../context/BookhavenContext';
import {BookCover} from '../ui/BookCover';
import {StarRating} from '../ui/StarRating';
import {EmptyState} from '../ui/EmptyState';
import {WishlistSection} from '../books/WishlistSection';

interface LibraryViewProps {
  onSelectBook: (book: Book) => void;
  onOpenAddBook: () => void;
  onOpenScanner: () => void;
}

type SortKey = 'dateAdded' | 'title' | 'author' | 'rating';

export const LibraryView: React.FC<LibraryViewProps> = ({
  onSelectBook,
  onOpenAddBook,
  onOpenScanner,
}) => {
  const {state, t, updateSettings, toggleBookFavorite} = useBookhaven();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [genreFilter, setGenreFilter] = useState<string>('all');
  const [yearFilter, setYearFilter] = useState<string>('all');
  const [ratingFilter, setRatingFilter] = useState<string>('all');
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [sortBy, setSortBy] = useState<SortKey>('dateAdded');
  const [sortAsc, setSortAsc] = useState(false);
  const [showFilters, setShowFilters] = useState(false);

  const viewMode = state.settings.libraryViewMode;

  const genres = useMemo(() => {
    const s = new Set<string>();
    state.books.forEach((b) => {
      if (b.genre.trim()) s.add(b.genre.trim());
    });
    return Array.from(s).sort();
  }, [state.books]);

  const years = useMemo(() => {
    const s = new Set<number>();
    state.books.forEach((b) => {
      if (b.publicationYear) s.add(b.publicationYear);
    });
    return Array.from(s).sort((a, b) => b - a);
  }, [state.books]);

  const filteredBooks = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = state.books.filter((book) => {
      if (q && !book.title.toLowerCase().includes(q) && !book.author.toLowerCase().includes(q)) {
        return false;
      }
      if (statusFilter !== 'all' && book.status !== statusFilter) return false;
      if (genreFilter !== 'all' && book.genre.trim() !== genreFilter) return false;
      if (yearFilter !== 'all' && String(book.publicationYear) !== yearFilter) return false;
      if (ratingFilter !== 'all' && book.rating < Number(ratingFilter)) return false;
      if (favoritesOnly && !book.isFavorite) return false;
      return true;
    });

    list.sort((a, b) => {
      let cmp = 0;
      if (sortBy === 'title') cmp = a.title.localeCompare(b.title);
      else if (sortBy === 'author') cmp = a.author.localeCompare(b.author);
      else if (sortBy === 'rating') cmp = a.rating - b.rating;
      else cmp = a.dateAdded.localeCompare(b.dateAdded);
      return sortAsc ? cmp : -cmp;
    });
    return list;
  }, [state.books, search, statusFilter, genreFilter, yearFilter, ratingFilter, favoritesOnly, sortBy, sortAsc]);

  const statusCounts = useMemo(() => {
    const counts: Record<ReadingStatus | 'all', number> = {
      unread: 0,
      currently_reading: 0,
      completed: 0,
      all: state.books.length,
    };
    state.books.forEach((book) => {
      counts[book.status] += 1;
    });
    return counts;
  }, [state.books]);

  const isWishlistView = statusFilter === 'wishlist';

  const hasActiveFilters =
    statusFilter !== 'all' ||
    genreFilter !== 'all' ||
    yearFilter !== 'all' ||
    ratingFilter !== 'all' ||
    favoritesOnly ||
    search.trim().length > 0;

  const resetFilters = () => {
    setSearch('');
    setStatusFilter('all');
    setGenreFilter('all');
    setYearFilter('all');
    setRatingFilter('all');
    setFavoritesOnly(false);
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-semibold tracking-tight">{t.library.title}</h1>
          <p className="mt-1 text-xs text-[#111B2E]/60 dark:text-[#F4EFE7]/60 tabular-nums">
            {isWishlistView ? state.wishlist.length : filteredBooks.length}{' '}
            {(isWishlistView ? state.wishlist.length : filteredBooks.length) === 1
              ? t.common.book
              : t.common.books}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onOpenScanner}
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#111B2E]/15 bg-[#FDFBF8] px-3.5 text-xs font-medium text-[#111B2E] hover:bg-[#111B2E]/5 dark:border-[#F4EFE7]/15 dark:bg-[#121B2B] dark:text-[#F4EFE7]"
          >
            <ScanBarcode className="h-4 w-4" />
            {t.nav.scanIsbn}
          </button>
          <button
            type="button"
            onClick={onOpenAddBook}
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#111B2E] px-4 text-xs font-medium text-[#FAF7F2] hover:bg-[#182640] dark:bg-[#C6A979] dark:text-[#0B111C]"
          >
            <Plus className="h-4 w-4" />
            {t.nav.addBook}
          </button>
        </div>
      </header>

      {/* Search & Controls */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative min-w-[200px] flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#111B2E]/45 dark:text-[#F4EFE7]/45" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t.library.searchPlaceholder}
              className="h-10 w-full rounded-lg border border-[#111B2E]/15 bg-[#FDFBF8] pl-9 pr-3 text-sm focus:border-[#C6A979] focus:outline-none dark:border-[#F4EFE7]/15 dark:bg-[#121B2B]"
            />
          </div>

          {!isWishlistView && (
            <>
              <button
                type="button"
                onClick={() => setShowFilters((v) => !v)}
                className={`inline-flex h-10 items-center gap-2 rounded-lg border px-3.5 text-xs font-medium transition-colors ${
                  showFilters || hasActiveFilters
                    ? 'border-[#C6A979] bg-[#C6A979]/12 text-[#755A31] dark:text-[#DFC9A1]'
                    : 'border-[#111B2E]/15 bg-[#FDFBF8] dark:border-[#F4EFE7]/15 dark:bg-[#121B2B]'
                }`}
              >
                <SlidersHorizontal className="h-4 w-4" />
                <span className="hidden sm:inline">Filter</span>
              </button>

              <div className="flex items-center rounded-lg border border-[#111B2E]/15 bg-[#FDFBF8] p-0.5 dark:border-[#F4EFE7]/15 dark:bg-[#121B2B]">
                <button
                  type="button"
                  onClick={() => updateSettings({libraryViewMode: 'grid'})}
                  aria-label={t.library.gridView}
                  className={`flex h-8 w-8 items-center justify-center rounded-md transition-colors ${
                    viewMode === 'grid'
                      ? 'bg-[#111B2E] text-[#FAF7F2] dark:bg-[#C6A979] dark:text-[#0B111C]'
                      : 'text-[#111B2E]/60 dark:text-[#F4EFE7]/60'
                  }`}
                >
                  <LayoutGrid className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => updateSettings({libraryViewMode: 'list'})}
                  aria-label={t.library.listView}
                  className={`flex h-8 w-8 items-center justify-center rounded-md transition-colors ${
                    viewMode === 'list'
                      ? 'bg-[#111B2E] text-[#FAF7F2] dark:bg-[#C6A979] dark:text-[#0B111C]'
                      : 'text-[#111B2E]/60 dark:text-[#F4EFE7]/60'
                  }`}
                >
                  <List className="h-4 w-4" />
                </button>
              </div>
            </>
          )}
        </div>

        {/* Owned status tabs + separated Wishlist (to-buy) section tab */}
        <div
          role="tablist"
          aria-label={t.bookForm.status}
          className="flex items-center gap-1.5 overflow-x-auto pb-1"
        >
          {READING_STATUS_ORDER.map((s) => (
            <button
              key={s}
              type="button"
              role="tab"
              aria-selected={statusFilter === s}
              onClick={() => setStatusFilter(s)}
              className={`inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg px-3 text-xs font-medium transition-colors whitespace-nowrap ${
                statusFilter === s
                  ? 'bg-[#111B2E] text-[#FAF7F2] dark:bg-[#C6A979] dark:text-[#0B111C]'
                  : 'text-[#111B2E]/70 hover:bg-[#111B2E]/6 dark:text-[#F4EFE7]/70 dark:hover:bg-[#F4EFE7]/8'
              }`}
            >
              <span>{t.status[s]}</span>
              <span
                className={`tabular-nums text-[11px] ${
                  statusFilter === s
                    ? 'text-[#FAF7F2]/75 dark:text-[#0B111C]/70'
                    : 'text-[#111B2E]/45 dark:text-[#F4EFE7]/45'
                }`}
              >
                {statusCounts[s]}
              </span>
            </button>
          ))}
          <button
            type="button"
            role="tab"
            aria-selected={statusFilter === 'all'}
            onClick={() => setStatusFilter('all')}
            className={`inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg px-3 text-xs font-medium transition-colors whitespace-nowrap ${
              statusFilter === 'all'
                ? 'bg-[#111B2E] text-[#FAF7F2] dark:bg-[#C6A979] dark:text-[#0B111C]'
                : 'text-[#111B2E]/70 hover:bg-[#111B2E]/6 dark:text-[#F4EFE7]/70 dark:hover:bg-[#F4EFE7]/8'
            }`}
          >
            <span>{t.common.all}</span>
            <span
              className={`tabular-nums text-[11px] ${
                statusFilter === 'all'
                  ? 'text-[#FAF7F2]/75 dark:text-[#0B111C]/70'
                  : 'text-[#111B2E]/45 dark:text-[#F4EFE7]/45'
              }`}
            >
              {statusCounts.all}
            </span>
          </button>

          {/* Visual separator: Wishlist is a separate to-buy collection, NOT a reading status */}
          <span
            aria-hidden="true"
            className="mx-1 h-5 w-px shrink-0 bg-[#111B2E]/15 dark:bg-[#F4EFE7]/15"
          />

          <button
            type="button"
            role="tab"
            aria-selected={isWishlistView}
            onClick={() => setStatusFilter('wishlist')}
            className={`inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg px-3 text-xs font-medium transition-colors whitespace-nowrap ${
              isWishlistView
                ? 'bg-[#223F35] text-[#FAF7F2] dark:bg-[#C6A979] dark:text-[#0B111C]'
                : 'text-[#8E7142] hover:bg-[#C6A979]/12 dark:text-[#DFC9A1] dark:hover:bg-[#C6A979]/15'
            }`}
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            <span>{t.wishlist.tab}</span>
            <span
              className={`tabular-nums text-[11px] ${
                isWishlistView
                  ? 'text-[#FAF7F2]/75 dark:text-[#0B111C]/70'
                  : 'text-[#8E7142]/75 dark:text-[#DFC9A1]/75'
              }`}
            >
              {state.wishlist.length}
            </span>
          </button>
        </div>

        {/* Expandable Advanced Filters */}
        {!isWishlistView && showFilters && (
          <div className="grid grid-cols-2 gap-3 rounded-xl border border-[#111B2E]/10 bg-[#FDFBF8] p-4 dark:border-[#F4EFE7]/10 dark:bg-[#121B2B] md:grid-cols-5">
            <select
              value={genreFilter}
              onChange={(e) => setGenreFilter(e.target.value)}
              aria-label={t.library.filterGenre}
              className="h-9 rounded-lg border border-[#111B2E]/15 bg-white px-2.5 text-xs dark:border-[#F4EFE7]/15 dark:bg-[#0B111C]"
            >
              <option value="all">{t.library.allGenres}</option>
              {genres.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
            <select
              value={yearFilter}
              onChange={(e) => setYearFilter(e.target.value)}
              aria-label={t.library.filterYear}
              className="h-9 rounded-lg border border-[#111B2E]/15 bg-white px-2.5 text-xs tabular-nums dark:border-[#F4EFE7]/15 dark:bg-[#0B111C]"
            >
              <option value="all">{t.library.allYears}</option>
              {years.map((y) => (
                <option key={y} value={String(y)}>
                  {y}
                </option>
              ))}
            </select>
            <select
              value={ratingFilter}
              onChange={(e) => setRatingFilter(e.target.value)}
              aria-label={t.library.filterRating}
              className="h-9 rounded-lg border border-[#111B2E]/15 bg-white px-2.5 text-xs dark:border-[#F4EFE7]/15 dark:bg-[#0B111C]"
            >
              <option value="all">{t.library.allRatings}</option>
              {[5, 4, 3, 2, 1].map((r) => (
                <option key={r} value={String(r)}>
                  {r}
                  {t.library.andUp}
                </option>
              ))}
            </select>
            <div className="flex gap-1.5">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortKey)}
                aria-label={t.library.sortBy}
                className="h-9 flex-1 rounded-lg border border-[#111B2E]/15 bg-white px-2.5 text-xs dark:border-[#F4EFE7]/15 dark:bg-[#0B111C]"
              >
                <option value="dateAdded">{t.library.sortDateAdded}</option>
                <option value="title">{t.library.sortTitle}</option>
                <option value="author">{t.library.sortAuthor}</option>
                <option value="rating">{t.library.sortRating}</option>
              </select>
              <button
                type="button"
                onClick={() => setSortAsc((v) => !v)}
                aria-label="Toggle sort direction"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#111B2E]/15 bg-white dark:border-[#F4EFE7]/15 dark:bg-[#0B111C]"
              >
                <ArrowUpDown className="h-3.5 w-3.5" />
              </button>
            </div>
            <div className="col-span-2 flex items-center justify-between gap-2 md:col-span-1">
              <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium">
                <input
                  type="checkbox"
                  checked={favoritesOnly}
                  onChange={(e) => setFavoritesOnly(e.target.checked)}
                  className="h-4 w-4 accent-[#C6A979]"
                />
                {t.library.favoritesOnly}
              </label>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="text-xs font-medium text-[#8E7142] hover:underline dark:text-[#DFC9A1]"
                >
                  {t.common.clear}
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Results */}
      {isWishlistView ? (
        <WishlistSection
          search={search}
          onPurchased={(book) => {
            setStatusFilter(book.status);
          }}
        />
      ) : state.books.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title={t.library.emptyTitle}
          description={t.library.emptyDesc}
          action={
            <>
              <button
                type="button"
                onClick={onOpenAddBook}
                className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#111B2E] px-5 text-sm font-medium text-[#FAF7F2] dark:bg-[#C6A979] dark:text-[#0B111C]"
              >
                <Plus className="h-4 w-4" />
                {t.nav.addBook}
              </button>
              <button
                type="button"
                onClick={onOpenScanner}
                className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#111B2E]/15 px-5 text-sm font-medium"
              >
                <ScanBarcode className="h-4 w-4" />
                {t.nav.scanIsbn}
              </button>
            </>
          }
        />
      ) : filteredBooks.length === 0 ? (
        <EmptyState
          icon={Search}
          title={t.common.noResults}
          description=""
          action={
            <button
              type="button"
              onClick={resetFilters}
              className="h-10 rounded-lg border border-[#111B2E]/15 px-4 text-sm font-medium"
            >
              {t.common.resetFilters}
            </button>
          }
        />
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {filteredBooks.map((book) => {
            const pct =
              book.totalPages > 0
                ? Math.min(100, Math.round((book.currentPage / book.totalPages) * 100))
                : 0;
            return (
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
                    className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-[#0B111C]/55 text-white backdrop-blur-sm transition-colors hover:bg-[#0B111C]/80"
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
                  className="mt-3 text-left"
                >
                  <p className="truncate font-serif-editorial text-sm font-semibold group-hover:text-[#8E7142] dark:group-hover:text-[#DFC9A1]">
                    {book.title}
                  </p>
                  <p className="truncate text-xs text-[#111B2E]/65 dark:text-[#F4EFE7]/65">
                    {book.author}
                  </p>
                  <p className="mt-1 text-[11px] text-[#111B2E]/55 dark:text-[#F4EFE7]/55">
                    {t.status[book.status]}
                    {book.status === 'currently_reading' && book.totalPages > 0 && (
                      <>
                        <span aria-hidden="true" className="mx-1.5 opacity-50">
                          ·
                        </span>
                        <span className="tabular-nums">{pct}%</span>
                      </>
                    )}
                  </p>
                </button>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="divide-y divide-[#111B2E]/10 rounded-2xl border border-[#111B2E]/10 bg-[#FDFBF8] dark:divide-[#F4EFE7]/10 dark:border-[#F4EFE7]/10 dark:bg-[#121B2B]">
          {filteredBooks.map((book) => {
            const pct =
              book.totalPages > 0
                ? Math.min(100, Math.round((book.currentPage / book.totalPages) * 100))
                : 0;
            return (
              <div
                key={book.id}
                className="flex items-center gap-4 p-4 transition-colors hover:bg-[#111B2E]/[0.025] dark:hover:bg-[#F4EFE7]/[0.03]"
              >
                <button
                  type="button"
                  onClick={() => onSelectBook(book)}
                  className="shrink-0"
                >
                  <BookCover
                    title={book.title}
                    author={book.author}
                    coverUrl={book.coverUrl}
                    palette={book.coverPalette}
                    size="sm"
                    className="w-12"
                  />
                </button>
                <button
                  type="button"
                  onClick={() => onSelectBook(book)}
                  className="min-w-0 flex-1 text-left"
                >
                  <h3 className="truncate font-serif-editorial text-base font-semibold">
                    {book.title}
                  </h3>
                  <p className="truncate text-xs text-[#111B2E]/65 dark:text-[#F4EFE7]/65">
                    {book.author}
                    {book.genre && (
                      <>
                        <span aria-hidden="true" className="mx-1.5 opacity-50">
                          ·
                        </span>
                        {book.genre}
                      </>
                    )}
                    {book.publicationYear && (
                      <>
                        <span aria-hidden="true" className="mx-1.5 opacity-50">
                          ·
                        </span>
                        <span className="tabular-nums">{book.publicationYear}</span>
                      </>
                    )}
                  </p>
                </button>
                <div className="hidden text-right sm:block">
                  <p className="text-xs font-medium">{t.status[book.status]}</p>
                  {book.totalPages > 0 && (
                    <p className="mt-0.5 text-[11px] tabular-nums text-[#111B2E]/55 dark:text-[#F4EFE7]/55">
                      {book.currentPage}/{book.totalPages} ({pct}%)
                    </p>
                  )}
                </div>
                <div className="hidden md:block">
                  <StarRating value={book.rating} size="sm" readOnly />
                </div>
                <button
                  type="button"
                  onClick={() => toggleBookFavorite(book.id)}
                  aria-label={t.common.favorite}
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[#111B2E]/60 hover:bg-[#111B2E]/5 dark:text-[#F4EFE7]/60"
                >
                  <Heart
                    className={`h-4 w-4 ${
                      book.isFavorite ? 'fill-[#C6A979] text-[#C6A979]' : ''
                    }`}
                  />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
