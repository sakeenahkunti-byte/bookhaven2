import React, {useMemo, useState} from 'react';
import {Heart, Search} from 'lucide-react';
import {Book} from '../../types';
import {useBookhaven} from '../../context/BookhavenContext';
import {BookCover} from '../ui/BookCover';
import {StarRating} from '../ui/StarRating';
import {EmptyState} from '../ui/EmptyState';

interface FavoritesViewProps {
  onSelectBook: (book: Book) => void;
}

export const FavoritesView: React.FC<FavoritesViewProps> = ({onSelectBook}) => {
  const {state, t, toggleBookFavorite} = useBookhaven();
  const [search, setSearch] = useState('');

  const favorites = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.books.filter(
      (b) =>
        b.isFavorite &&
        (!q || b.title.toLowerCase().includes(q) || b.author.toLowerCase().includes(q))
    );
  }, [state.books, search]);

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-semibold tracking-tight">
            {t.favorites.title}
          </h1>
          <p className="mt-1 text-xs text-[#111B2E]/60 dark:text-[#F4EFE7]/60 tabular-nums">
            {favorites.length} {favorites.length === 1 ? t.common.book : t.common.books}
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#111B2E]/45 dark:text-[#F4EFE7]/45" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t.favorites.searchPlaceholder}
            className="h-10 w-full rounded-lg border border-[#111B2E]/15 bg-[#FDFBF8] pl-9 pr-3 text-sm focus:border-[#C6A979] focus:outline-none dark:border-[#F4EFE7]/15 dark:bg-[#121B2B]"
          />
        </div>
      </header>

      {favorites.length === 0 ? (
        <EmptyState
          icon={Heart}
          title={search ? t.common.noResults : t.favorites.emptyTitle}
          description={search ? '' : t.favorites.emptyDesc}
        />
      ) : (
        <div className="grid grid-cols-2 gap-x-5 gap-y-8 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {favorites.map((book) => (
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
                  className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-[#0B111C]/60 text-[#C6A979] backdrop-blur-sm"
                >
                  <Heart className="h-3.5 w-3.5 fill-current" />
                </button>
              </div>
              <button
                type="button"
                onClick={() => onSelectBook(book)}
                className="mt-3 text-left"
              >
                <h2 className="truncate font-serif-editorial text-sm font-semibold">
                  {book.title}
                </h2>
                <p className="truncate text-xs text-[#111B2E]/65 dark:text-[#F4EFE7]/65">
                  {book.author}
                </p>
                {book.rating > 0 && (
                  <div className="mt-1">
                    <StarRating value={book.rating} size="sm" readOnly />
                  </div>
                )}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
