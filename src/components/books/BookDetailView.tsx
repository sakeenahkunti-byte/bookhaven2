import React, {useEffect, useState} from 'react';
import {
  ArrowLeft,
  Check,
  Edit3,
  Heart,
  NotebookPen,
  Quote as QuoteIcon,
  Trash2,
} from 'lucide-react';
import {Book, READING_STATUS_ORDER, ReadingStatus} from '../../types';
import {useBookhaven} from '../../context/BookhavenContext';
import {formatReadableDate} from '../../lib/dates';
import {BookCover} from '../ui/BookCover';
import {StarRating} from '../ui/StarRating';
import {ConfirmDialog} from '../ui/ConfirmDialog';

interface BookDetailViewProps {
  book: Book;
  onBack: () => void;
  onEdit: (book: Book) => void;
  onOpenJournalForBook: (bookId: string) => void;
  onOpenQuoteForBook: (book: Book) => void;
}

export const BookDetailView: React.FC<BookDetailViewProps> = ({
  book,
  onBack,
  onEdit,
  onOpenJournalForBook,
  onOpenQuoteForBook,
}) => {
  const {
    state,
    t,
    updateBook,
    updateBookProgress,
    toggleBookFavorite,
    deleteBook,
    toggleBookInCollection,
  } = useBookhaven();

  const [pageInput, setPageInput] = useState(String(book.currentPage));
  const [reviewDraft, setReviewDraft] = useState(book.review);
  const [notesDraft, setNotesDraft] = useState(book.notes);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    setPageInput(String(book.currentPage));
    setReviewDraft(book.review);
    setNotesDraft(book.notes);
  }, [book.id, book.currentPage, book.review, book.notes]);

  const progressPct =
    book.totalPages > 0
      ? Math.min(100, Math.round((book.currentPage / book.totalPages) * 100))
      : book.status === 'completed'
      ? 100
      : 0;

  const linkedJournal = state.journal
    .filter((j) => j.bookId === book.id)
    .sort((a, b) => b.date.localeCompare(a.date));

  const linkedQuotes = state.quotes
    .filter(
      (q) =>
        q.bookId === book.id ||
        q.bookTitle.trim().toLowerCase() === book.title.trim().toLowerCase()
    )
    .sort((a, b) => b.dateSaved.localeCompare(a.dateSaved));

  const handleSavePage = () => {
    const num = Math.max(0, Number(pageInput) || 0);
    updateBookProgress(book.id, num);
  };

  const handleDelta = (delta: number) => {
    const next = Math.max(
      0,
      book.totalPages > 0
        ? Math.min(book.totalPages, book.currentPage + delta)
        : book.currentPage + delta
    );
    setPageInput(String(next));
    updateBookProgress(book.id, next);
  };

  return (
    <div className="space-y-8 pb-8">
      {/* Top back bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex h-10 items-center gap-2 rounded-lg px-2 text-sm font-medium text-[#111B2E]/75 transition-colors hover:bg-[#111B2E]/6 hover:text-[#111B2E] dark:text-[#F4EFE7]/75 dark:hover:bg-[#F4EFE7]/8 dark:hover:text-[#F4EFE7]"
        >
          <ArrowLeft className="h-4 w-4" />
          {t.common.back}
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => toggleBookFavorite(book.id)}
            aria-label={t.common.favorite}
            className={`inline-flex h-10 w-10 items-center justify-center rounded-lg border transition-colors ${
              book.isFavorite
                ? 'border-[#C6A979]/50 bg-[#C6A979]/12 text-[#8E7142] dark:text-[#DFC9A1]'
                : 'border-[#111B2E]/15 text-[#111B2E]/70 hover:bg-[#111B2E]/5 dark:border-[#F4EFE7]/15 dark:text-[#F4EFE7]/70'
            }`}
          >
            <Heart className={`h-4 w-4 ${book.isFavorite ? 'fill-current' : ''}`} />
          </button>
          <button
            type="button"
            onClick={() => onEdit(book)}
            className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-[#111B2E]/15 px-3.5 text-sm font-medium text-[#111B2E] hover:bg-[#111B2E]/5 dark:border-[#F4EFE7]/15 dark:text-[#F4EFE7] dark:hover:bg-[#F4EFE7]/8"
          >
            <Edit3 className="h-4 w-4" />
            <span className="hidden sm:inline">{t.common.edit}</span>
          </button>
          <button
            type="button"
            onClick={() => setConfirmDelete(true)}
            aria-label={t.common.delete}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#111B2E]/15 text-[#111B2E]/70 hover:border-[#8F2D2D]/40 hover:text-[#8F2D2D] dark:border-[#F4EFE7]/15 dark:text-[#F4EFE7]/70"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Hero Split */}
      <div className="grid grid-cols-1 gap-8 md:grid-cols-[240px_1fr] lg:grid-cols-[280px_1fr]">
        <div className="mx-auto w-52 md:mx-0 md:w-full">
          <BookCover
            title={book.title}
            author={book.author}
            coverUrl={book.coverUrl}
            palette={book.coverPalette}
            size="lg"
          />
        </div>

        <div className="space-y-6">
          <div>
            <p className="text-xs font-medium text-[#8E7142] dark:text-[#DFC9A1]">
              {t.status[book.status]}
              {book.genre && (
                <>
                  <span aria-hidden="true" className="mx-2 opacity-50">
                    ·
                  </span>
                  {book.genre}
                </>
              )}
              {book.publicationYear && (
                <>
                  <span aria-hidden="true" className="mx-2 opacity-50">
                    ·
                  </span>
                  <span className="tabular-nums">{book.publicationYear}</span>
                </>
              )}
            </p>
            <h1 className="font-serif-editorial mt-2 text-3xl font-semibold leading-tight text-[#111B2E] dark:text-[#F4EFE7] sm:text-4xl">
              {book.title}
            </h1>
            <p className="mt-1.5 text-lg text-[#111B2E]/70 dark:text-[#F4EFE7]/70">{book.author}</p>

            <div className="mt-4 flex flex-wrap items-center gap-4">
              <StarRating
                value={book.rating}
                onChange={(rating) => updateBook(book.id, {rating})}
                size="md"
              />
              <select
                value={book.status}
                onChange={(e) =>
                  updateBookProgress(book.id, book.currentPage, e.target.value as ReadingStatus)
                }
                aria-label={t.bookForm.status}
                className="h-9 rounded-lg border border-[#111B2E]/15 bg-[#FDFBF8] px-3 text-xs font-medium text-[#111B2E] focus:border-[#C6A979] focus:outline-none dark:border-[#F4EFE7]/15 dark:bg-[#121B2B] dark:text-[#F4EFE7]"
              >
                {READING_STATUS_ORDER.map((s) => (
                  <option key={s} value={s}>
                    {t.status[s]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Reading Progress Card */}
          <div className="rounded-2xl border border-[#111B2E]/10 bg-[#FDFBF8] p-5 dark:border-[#F4EFE7]/10 dark:bg-[#121B2B]">
            <div className="flex items-baseline justify-between gap-2">
              <h2 className="font-display text-sm font-semibold">{t.bookDetail.progress}</h2>
              <span className="font-display text-sm font-semibold tabular-nums text-[#223F35] dark:text-[#DFC9A1]">
                {progressPct}%
                {book.totalPages > 0 && (
                  <span className="ml-2 font-sans text-xs font-normal text-[#111B2E]/60 dark:text-[#F4EFE7]/60">
                    {book.currentPage} / {book.totalPages} {t.common.pages}
                  </span>
                )}
              </span>
            </div>

            <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[#111B2E]/10 dark:bg-[#F4EFE7]/10">
              <div
                className="h-full rounded-full bg-[#223F35] transition-all duration-300 dark:bg-[#C6A979]"
                style={{width: `${progressPct}%`}}
              />
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-2">
              <input
                type="number"
                min={0}
                max={book.totalPages > 0 ? book.totalPages : undefined}
                value={pageInput}
                onChange={(e) => setPageInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleSavePage();
                }}
                aria-label={t.bookForm.currentPage}
                className="h-9 w-24 rounded-lg border border-[#111B2E]/15 bg-white px-3 text-sm tabular-nums focus:border-[#C6A979] focus:outline-none dark:border-[#F4EFE7]/15 dark:bg-[#0B111C]"
              />
              <button
                type="button"
                onClick={handleSavePage}
                className="h-9 rounded-lg bg-[#111B2E] px-3.5 text-xs font-medium text-[#FAF7F2] hover:bg-[#182640] dark:bg-[#C6A979] dark:text-[#0B111C]"
              >
                {t.bookDetail.logPages}
              </button>
              <button
                type="button"
                onClick={() => handleDelta(10)}
                className="h-9 rounded-lg border border-[#111B2E]/15 px-3 text-xs font-medium tabular-nums hover:bg-[#111B2E]/5 dark:border-[#F4EFE7]/15 dark:hover:bg-[#F4EFE7]/8"
              >
                +10
              </button>
              <button
                type="button"
                onClick={() => handleDelta(25)}
                className="h-9 rounded-lg border border-[#111B2E]/15 px-3 text-xs font-medium tabular-nums hover:bg-[#111B2E]/5 dark:border-[#F4EFE7]/15 dark:hover:bg-[#F4EFE7]/8"
              >
                +25
              </button>
              {book.status !== 'completed' && (
                <button
                  type="button"
                  onClick={() =>
                    updateBookProgress(book.id, book.totalPages || book.currentPage, 'completed')
                  }
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#223F35] px-3.5 text-xs font-medium text-[#FAF7F2] hover:bg-[#2E5547]"
                >
                  <Check className="h-3.5 w-3.5" />
                  {t.bookDetail.finishBook}
                </button>
              )}
            </div>
          </div>

          {/* Metadata hairline grid */}
          <dl className="grid grid-cols-2 gap-x-6 gap-y-3 border-t border-[#111B2E]/10 pt-5 text-sm dark:border-[#F4EFE7]/10 sm:grid-cols-3">
            <div>
              <dt className="text-xs text-[#111B2E]/55 dark:text-[#F4EFE7]/55">{t.bookDetail.isbn}</dt>
              <dd className="mt-0.5 font-medium tabular-nums">{book.isbn || '—'}</dd>
            </div>
            <div>
              <dt className="text-xs text-[#111B2E]/55 dark:text-[#F4EFE7]/55">
                {t.bookDetail.publisher}
              </dt>
              <dd className="mt-0.5 font-medium">{book.publisher || '—'}</dd>
            </div>
            <div>
              <dt className="text-xs text-[#111B2E]/55 dark:text-[#F4EFE7]/55">
                {t.bookDetail.dateAdded}
              </dt>
              <dd className="mt-0.5 font-medium">
                {formatReadableDate(book.dateAdded, state.settings.language)}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#111B2E]/55 dark:text-[#F4EFE7]/55">
                {t.bookDetail.started}
              </dt>
              <dd className="mt-0.5 font-medium">
                {formatReadableDate(book.startDate, state.settings.language)}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#111B2E]/55 dark:text-[#F4EFE7]/55">
                {t.bookDetail.completed}
              </dt>
              <dd className="mt-0.5 font-medium">
                {formatReadableDate(book.completionDate, state.settings.language)}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#111B2E]/55 dark:text-[#F4EFE7]/55">
                {t.bookForm.totalPages}
              </dt>
              <dd className="mt-0.5 font-medium tabular-nums">
                {book.totalPages > 0 ? book.totalPages : '—'}
              </dd>
            </div>
          </dl>

          {/* Collections quick toggle */}
          {state.collections.length > 0 && (
            <div className="border-t border-[#111B2E]/10 pt-5 dark:border-[#F4EFE7]/10">
              <p className="mb-2.5 text-xs font-medium text-[#111B2E]/60 dark:text-[#F4EFE7]/60">
                {t.bookDetail.inCollections}
              </p>
              <div className="flex flex-wrap gap-2">
                {state.collections.map((col) => {
                  const active = col.bookIds.includes(book.id);
                  return (
                    <button
                      key={col.id}
                      type="button"
                      onClick={() => toggleBookInCollection(col.id, book.id)}
                      className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition-colors ${
                        active
                          ? 'border-[#223F35] bg-[#223F35] text-[#FAF7F2] dark:border-[#C6A979] dark:bg-[#C6A979] dark:text-[#0B111C]'
                          : 'border-[#111B2E]/15 text-[#111B2E]/80 hover:bg-[#111B2E]/5 dark:border-[#F4EFE7]/15 dark:text-[#F4EFE7]/80'
                      }`}
                    >
                      {active && <Check className="h-3 w-3" />}
                      {col.name}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Review & Notes */}
      <div className="grid grid-cols-1 gap-6 border-t border-[#111B2E]/10 pt-8 dark:border-[#F4EFE7]/10 md:grid-cols-2">
        <div className="space-y-2.5">
          <label className="font-display text-base font-semibold">
            {t.bookDetail.personalReview}
          </label>
          <textarea
            rows={4}
            value={reviewDraft}
            onChange={(e) => setReviewDraft(e.target.value)}
            placeholder={t.bookDetail.reviewPlaceholder}
            className="w-full rounded-xl border border-[#111B2E]/12 bg-[#FDFBF8] p-4 text-sm leading-relaxed focus:border-[#C6A979] focus:outline-none dark:border-[#F4EFE7]/12 dark:bg-[#121B2B]"
          />
          {reviewDraft !== book.review && (
            <button
              type="button"
              onClick={() => updateBook(book.id, {review: reviewDraft.trim()})}
              className="h-9 rounded-lg bg-[#111B2E] px-4 text-xs font-medium text-[#FAF7F2] dark:bg-[#C6A979] dark:text-[#0B111C]"
            >
              {t.common.save}
            </button>
          )}
        </div>

        <div className="space-y-2.5">
          <label className="font-display text-base font-semibold">
            {t.bookDetail.personalNotes}
          </label>
          <textarea
            rows={4}
            value={notesDraft}
            onChange={(e) => setNotesDraft(e.target.value)}
            placeholder={t.bookDetail.notesPlaceholder}
            className="w-full rounded-xl border border-[#111B2E]/12 bg-[#FDFBF8] p-4 text-sm leading-relaxed focus:border-[#C6A979] focus:outline-none dark:border-[#F4EFE7]/12 dark:bg-[#121B2B]"
          />
          {notesDraft !== book.notes && (
            <button
              type="button"
              onClick={() => updateBook(book.id, {notes: notesDraft.trim()})}
              className="h-9 rounded-lg bg-[#111B2E] px-4 text-xs font-medium text-[#FAF7F2] dark:bg-[#C6A979] dark:text-[#0B111C]"
            >
              {t.bookDetail.saveNotes}
            </button>
          )}
        </div>
      </div>

      {/* Associated Journal & Quotes */}
      <div className="grid grid-cols-1 gap-8 border-t border-[#111B2E]/10 pt-8 dark:border-[#F4EFE7]/10 md:grid-cols-2">
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold">
              {t.bookDetail.associatedJournal}
            </h2>
            <button
              type="button"
              onClick={() => onOpenJournalForBook(book.id)}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#111B2E]/15 px-3 text-xs font-medium hover:bg-[#111B2E]/5 dark:border-[#F4EFE7]/15 dark:hover:bg-[#F4EFE7]/8"
            >
              <NotebookPen className="h-3.5 w-3.5" />
              {t.bookDetail.writeEntry}
            </button>
          </div>
          {linkedJournal.length === 0 ? (
            <p className="text-sm text-[#111B2E]/55 dark:text-[#F4EFE7]/55">
              {t.bookDetail.noLinkedJournal}
            </p>
          ) : (
            <div className="divide-y divide-[#111B2E]/10 dark:divide-[#F4EFE7]/10">
              {linkedJournal.map((entry) => (
                <article key={entry.id} className="py-4 first:pt-0">
                  <p className="text-xs text-[#111B2E]/55 dark:text-[#F4EFE7]/55">
                    {formatReadableDate(entry.date, state.settings.language)}
                  </p>
                  <h3 className="mt-1 font-medium">{entry.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-[#111B2E]/75 dark:text-[#F4EFE7]/75">
                    {entry.content}
                  </p>
                </article>
              ))}
            </div>
          )}
        </section>

        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold">{t.bookDetail.associatedQuotes}</h2>
            <button
              type="button"
              onClick={() => onOpenQuoteForBook(book)}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#111B2E]/15 px-3 text-xs font-medium hover:bg-[#111B2E]/5 dark:border-[#F4EFE7]/15 dark:hover:bg-[#F4EFE7]/8"
            >
              <QuoteIcon className="h-3.5 w-3.5" />
              {t.bookDetail.addQuote}
            </button>
          </div>
          {linkedQuotes.length === 0 ? (
            <p className="text-sm text-[#111B2E]/55 dark:text-[#F4EFE7]/55">
              {t.bookDetail.noLinkedQuotes}
            </p>
          ) : (
            <div className="divide-y divide-[#111B2E]/10 dark:divide-[#F4EFE7]/10">
              {linkedQuotes.map((q) => (
                <blockquote key={q.id} className="py-4 first:pt-0">
                  <p className="font-serif-editorial text-lg italic leading-relaxed text-[#111B2E] dark:text-[#F4EFE7]">
                    “{q.text}”
                  </p>
                  {q.pageNumber && (
                    <footer className="mt-1.5 text-xs text-[#111B2E]/55 dark:text-[#F4EFE7]/55 tabular-nums">
                      p. {q.pageNumber}
                    </footer>
                  )}
                </blockquote>
              ))}
            </div>
          )}
        </section>
      </div>

      <ConfirmDialog
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        onConfirm={() => {
          deleteBook(book.id);
          onBack();
        }}
        title={t.library.deleteTitle}
        description={t.library.deleteDesc}
        confirmLabel={t.common.delete}
        cancelLabel={t.common.cancel}
        destructive
      />
    </div>
  );
};
