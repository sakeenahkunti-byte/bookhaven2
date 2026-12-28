import React, {useEffect, useMemo, useState} from 'react';
import {Edit3, Heart, Plus, Quote as QuoteIcon, Search, Trash2} from 'lucide-react';
import {Book, Quote} from '../../types';
import {useBookhaven} from '../../context/BookhavenContext';
import {formatReadableDate, getLocalDateString} from '../../lib/dates';
import {Modal} from '../ui/Modal';
import {ConfirmDialog} from '../ui/ConfirmDialog';
import {EmptyState} from '../ui/EmptyState';
import {BookhavenLogo} from '../brand/BookhavenLogo';

interface QuotesViewProps {
  initialComposeBook?: Book | null;
  onClearInitialCompose?: () => void;
}

export const QuotesView: React.FC<QuotesViewProps> = ({
  initialComposeBook,
  onClearInitialCompose,
}) => {
  const {state, t, addQuote, updateQuote, toggleQuoteFavorite, deleteQuote} = useBookhaven();
  const [search, setSearch] = useState('');
  const [bookFilter, setBookFilter] = useState('all');
  const [favoritesOnly, setFavoritesOnly] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Quote | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Quote | null>(null);

  const [text, setText] = useState('');
  const [bookTitle, setBookTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [bookId, setBookId] = useState<string>('');
  const [pageNumber, setPageNumber] = useState('');
  const [dateSaved, setDateSaved] = useState(getLocalDateString());
  const [note, setNote] = useState('');
  const [isFavorite, setIsFavorite] = useState(false);
  const [error, setError] = useState('');

  const openNew = (linked?: Book | null) => {
    setEditing(null);
    setText('');
    setBookTitle(linked?.title || '');
    setAuthor(linked?.author || '');
    setBookId(linked?.id || '');
    setPageNumber('');
    setDateSaved(getLocalDateString());
    setNote('');
    setIsFavorite(false);
    setError('');
    setModalOpen(true);
  };

  useEffect(() => {
    if (initialComposeBook) {
      openNew(initialComposeBook);
      onClearInitialCompose?.();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialComposeBook]);

  const openEdit = (q: Quote) => {
    setEditing(q);
    setText(q.text);
    setBookTitle(q.bookTitle);
    setAuthor(q.author);
    setBookId(q.bookId || '');
    setPageNumber(q.pageNumber ? String(q.pageNumber) : '');
    setDateSaved(q.dateSaved);
    setNote(q.note);
    setIsFavorite(q.isFavorite);
    setError('');
    setModalOpen(true);
  };

  const uniqueBooks = useMemo(() => {
    const s = new Set<string>();
    state.quotes.forEach((q) => {
      if (q.bookTitle.trim()) s.add(q.bookTitle.trim());
    });
    return Array.from(s).sort();
  }, [state.quotes]);

  const quoteOfTheDay = useMemo(() => {
    if (state.quotes.length === 0) return null;
    const todayStr = getLocalDateString();
    let hash = 0;
    for (let i = 0; i < todayStr.length; i += 1) {
      hash = (hash * 31 + todayStr.charCodeAt(i)) >>> 0;
    }
    return state.quotes[hash % state.quotes.length];
  }, [state.quotes]);

  const filteredQuotes = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...state.quotes]
      .filter((item) => {
        if (
          q &&
          !item.text.toLowerCase().includes(q) &&
          !item.bookTitle.toLowerCase().includes(q) &&
          !item.author.toLowerCase().includes(q)
        ) {
          return false;
        }
        if (bookFilter !== 'all' && item.bookTitle.trim() !== bookFilter) return false;
        if (favoritesOnly && !item.isFavorite) return false;
        return true;
      })
      .sort((a, b) => b.dateSaved.localeCompare(a.dateSaved));
  }, [state.quotes, search, bookFilter, favoritesOnly]);

  const handleSelectLibraryBook = (id: string) => {
    setBookId(id);
    const b = state.books.find((item) => item.id === id);
    if (b) {
      setBookTitle(b.title);
      setAuthor(b.author);
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) {
      setError(t.quotes.quoteRequired);
      return;
    }
    const payload = {
      text: text.trim(),
      bookTitle: bookTitle.trim(),
      author: author.trim(),
      bookId: bookId || null,
      pageNumber: pageNumber.trim() ? Math.max(1, Number(pageNumber) || 1) : null,
      dateSaved: dateSaved || getLocalDateString(),
      note: note.trim(),
      isFavorite,
    };
    if (editing) {
      updateQuote(editing.id, payload);
    } else {
      addQuote(payload);
    }
    setModalOpen(false);
  };

  const inputCls =
    'h-10 w-full rounded-lg border border-[#111B2E]/15 bg-white px-3 text-sm focus:border-[#C6A979] focus:outline-none dark:border-[#F4EFE7]/15 dark:bg-[#0B111C]';

  return (
    <div className="space-y-8">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-semibold tracking-tight">{t.quotes.title}</h1>
          <p className="mt-1 text-xs text-[#111B2E]/60 dark:text-[#F4EFE7]/60 tabular-nums">
            {state.quotes.length}
          </p>
        </div>
        <button
          type="button"
          onClick={() => openNew()}
          className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#111B2E] px-4 text-xs font-medium text-[#FAF7F2] hover:bg-[#182640] dark:bg-[#C6A979] dark:text-[#0B111C]"
        >
          <Plus className="h-4 w-4" />
          {t.quotes.addQuote}
        </button>
      </header>

      {/* Quote of the Day Editorial Feature */}
      {quoteOfTheDay && (
        <section className="relative overflow-hidden rounded-3xl bg-[#111B2E] px-6 py-12 text-center text-[#FAF7F2] sm:px-14 sm:py-16">
          <div className="mb-4 flex justify-center">
            <BookhavenLogo variant="symbol" tone="light" size="sm" />
          </div>
          <p className="text-xs font-medium tracking-[0.12em] text-[#DFC9A1]">
            {t.quotes.quoteOfTheDay}
          </p>
          <blockquote className="font-serif-editorial mx-auto mt-5 max-w-3xl text-2xl italic leading-[1.35] sm:text-4xl">
            “{quoteOfTheDay.text}”
          </blockquote>
          <div className="mx-auto mt-6 h-px w-10 bg-[#C49B9E]/60" />
          <p className="mt-4 text-xs tracking-[0.04em] text-[#FAF7F2]/78">
            {quoteOfTheDay.author}
            {quoteOfTheDay.bookTitle && (
              <>
                <span aria-hidden="true" className="mx-2 opacity-50">
                  ·
                </span>
                <span className="italic">{quoteOfTheDay.bookTitle}</span>
              </>
            )}
            {quoteOfTheDay.pageNumber && (
              <>
                <span aria-hidden="true" className="mx-2 opacity-50">
                  ·
                </span>
                <span className="tabular-nums">p. {quoteOfTheDay.pageNumber}</span>
              </>
            )}
          </p>
        </section>
      )}

      {/* Search & Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-[200px] flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#111B2E]/45 dark:text-[#F4EFE7]/45" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t.quotes.searchPlaceholder}
            className="h-10 w-full rounded-lg border border-[#111B2E]/15 bg-[#FDFBF8] pl-9 pr-3 text-sm focus:border-[#C6A979] focus:outline-none dark:border-[#F4EFE7]/15 dark:bg-[#121B2B]"
          />
        </div>
        <select
          value={bookFilter}
          onChange={(e) => setBookFilter(e.target.value)}
          aria-label={t.quotes.filterBook}
          className="h-10 rounded-lg border border-[#111B2E]/15 bg-[#FDFBF8] px-3 text-xs font-medium dark:border-[#F4EFE7]/15 dark:bg-[#121B2B]"
        >
          <option value="all">{t.quotes.filterBook}</option>
          {uniqueBooks.map((b) => (
            <option key={b} value={b}>
              {b}
            </option>
          ))}
        </select>
        <label className="inline-flex h-10 cursor-pointer items-center gap-2 px-1 text-xs font-medium">
          <input
            type="checkbox"
            checked={favoritesOnly}
            onChange={(e) => setFavoritesOnly(e.target.checked)}
            className="h-4 w-4 accent-[#C6A979]"
          />
          {t.quotes.favoritesOnly}
        </label>
      </div>

      {/* Editorial Quote Wall */}
      {filteredQuotes.length === 0 ? (
        <EmptyState
          icon={QuoteIcon}
          title={search || bookFilter !== 'all' || favoritesOnly ? t.common.noResults : t.quotes.emptyTitle}
          description={search ? '' : t.quotes.emptyDesc}
          action={
            !search && (
              <button
                type="button"
                onClick={() => openNew()}
                className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#111B2E] px-5 text-sm font-medium text-[#FAF7F2] dark:bg-[#C6A979] dark:text-[#0B111C]"
              >
                <Plus className="h-4 w-4" />
                {t.quotes.addQuote}
              </button>
            )
          }
        />
      ) : (
        <div className="columns-1 gap-5 space-y-5 md:columns-2">
          {filteredQuotes.map((q) => (
            <figure
              key={q.id}
              className="break-inside-avoid rounded-2xl border border-[#111B2E]/10 bg-[#FDFBF8] p-6 dark:border-[#F4EFE7]/10 dark:bg-[#121B2B]"
            >
              <blockquote className="font-serif-editorial text-xl italic leading-relaxed text-[#111B2E] dark:text-[#F4EFE7]">
                “{q.text}”
              </blockquote>
              <figcaption className="mt-4 text-xs text-[#111B2E]/65 dark:text-[#F4EFE7]/65">
                <span className="font-semibold text-[#111B2E] dark:text-[#F4EFE7]">
                  {q.author || t.common.unknownAuthor}
                </span>
                {q.bookTitle && (
                  <>
                    <span aria-hidden="true" className="mx-2 opacity-50">
                      ·
                    </span>
                    <span className="italic">{q.bookTitle}</span>
                  </>
                )}
                {q.pageNumber && (
                  <>
                    <span aria-hidden="true" className="mx-2 opacity-50">
                      ·
                    </span>
                    <span className="tabular-nums">p. {q.pageNumber}</span>
                  </>
                )}
              </figcaption>
              {q.note && (
                <p className="mt-3 border-t border-[#111B2E]/8 pt-3 text-xs leading-relaxed text-[#111B2E]/68 dark:border-[#F4EFE7]/8 dark:text-[#F4EFE7]/68">
                  {q.note}
                </p>
              )}
              <div className="mt-4 flex items-center justify-between border-t border-[#111B2E]/8 pt-3 dark:border-[#F4EFE7]/8">
                <span className="text-[11px] text-[#111B2E]/50 dark:text-[#F4EFE7]/50">
                  {formatReadableDate(q.dateSaved, state.settings.language)}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => toggleQuoteFavorite(q.id)}
                    aria-label={t.common.favorite}
                    className={`flex h-8 w-8 items-center justify-center rounded-lg transition-colors ${
                      q.isFavorite
                        ? 'text-[#C6A979]'
                        : 'text-[#111B2E]/50 hover:text-[#C6A979] dark:text-[#F4EFE7]/50'
                    }`}
                  >
                    <Heart className={`h-4 w-4 ${q.isFavorite ? 'fill-current' : ''}`} />
                  </button>
                  <button
                    type="button"
                    onClick={() => openEdit(q)}
                    aria-label={t.common.edit}
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-[#111B2E]/55 hover:text-[#111B2E] dark:text-[#F4EFE7]/55"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(q)}
                    aria-label={t.common.delete}
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-[#111B2E]/55 hover:text-[#8F2D2D] dark:text-[#F4EFE7]/55"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </figure>
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? t.quotes.editQuote : t.quotes.addQuote}
        maxWidth="lg"
      >
        <form onSubmit={handleSave} className="space-y-4">
          {error && (
            <div className="rounded-lg border border-[#8F2D2D]/30 bg-[#8F2D2D]/10 px-3.5 py-2.5 text-sm text-[#8F2D2D] dark:text-[#F3B0B0]">
              {error}
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#111B2E]/75 dark:text-[#F4EFE7]/75">
              {t.quotes.quoteText} <span className="text-[#C6A979]">*</span>
            </label>
            <textarea
              rows={4}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={t.quotes.quotePlaceholder}
              className="w-full rounded-xl border border-[#111B2E]/15 bg-white p-3.5 font-serif-editorial text-base italic leading-relaxed focus:border-[#C6A979] focus:outline-none dark:border-[#F4EFE7]/15 dark:bg-[#0B111C]"
            />
          </div>

          {state.books.length > 0 && (
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#111B2E]/75 dark:text-[#F4EFE7]/75">
                {t.journal.linkedBook} ({t.common.optional})
              </label>
              <select
                value={bookId}
                onChange={(e) => handleSelectLibraryBook(e.target.value)}
                className={inputCls}
              >
                <option value="">{t.journal.noBook}</option>
                {state.books.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.title} — {b.author}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#111B2E]/75 dark:text-[#F4EFE7]/75">
                {t.quotes.bookTitle}
              </label>
              <input
                type="text"
                value={bookTitle}
                onChange={(e) => setBookTitle(e.target.value)}
                className={inputCls}
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#111B2E]/75 dark:text-[#F4EFE7]/75">
                {t.quotes.author}
              </label>
              <input
                type="text"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                className={inputCls}
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#111B2E]/75 dark:text-[#F4EFE7]/75">
                {t.quotes.pageNumber} ({t.common.optional})
              </label>
              <input
                type="number"
                min={1}
                value={pageNumber}
                onChange={(e) => setPageNumber(e.target.value)}
                className={`${inputCls} tabular-nums`}
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#111B2E]/75 dark:text-[#F4EFE7]/75">
                {t.quotes.dateSaved}
              </label>
              <input
                type="date"
                value={dateSaved}
                onChange={(e) => setDateSaved(e.target.value)}
                className={inputCls}
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#111B2E]/75 dark:text-[#F4EFE7]/75">
              {t.quotes.personalNote} ({t.common.optional})
            </label>
            <textarea
              rows={2}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="w-full rounded-lg border border-[#111B2E]/15 bg-white px-3 py-2 text-sm focus:border-[#C6A979] focus:outline-none dark:border-[#F4EFE7]/15 dark:bg-[#0B111C]"
            />
          </div>

          <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm">
            <input
              type="checkbox"
              checked={isFavorite}
              onChange={(e) => setIsFavorite(e.target.checked)}
              className="h-4 w-4 accent-[#C6A979]"
            />
            {t.common.favorite}
          </label>

          <div className="flex flex-col-reverse gap-2 border-t border-[#111B2E]/10 pt-4 dark:border-[#F4EFE7]/10 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="h-10 rounded-lg border border-[#111B2E]/15 px-5 text-sm font-medium"
            >
              {t.common.cancel}
            </button>
            <button
              type="submit"
              className="h-10 rounded-lg bg-[#111B2E] px-6 text-sm font-medium text-[#FAF7F2] dark:bg-[#C6A979] dark:text-[#0B111C]"
            >
              {t.common.save}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) deleteQuote(deleteTarget.id);
        }}
        title={t.quotes.deleteTitle}
        description={t.quotes.deleteDesc}
        confirmLabel={t.common.delete}
        cancelLabel={t.common.cancel}
        destructive
      />
    </div>
  );
};
