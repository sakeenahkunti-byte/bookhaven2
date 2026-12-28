import React, {useEffect, useMemo, useRef, useState} from 'react';
import {ImagePlus, Trash2} from 'lucide-react';
import {Book, CoverPalette, READING_STATUS_ORDER, ReadingStatus} from '../../types';
import {useBookhaven} from '../../context/BookhavenContext';
import {GENRE_SUGGESTIONS} from '../../i18n/translations';
import {compressImageFile} from '../../lib/imageUtils';
import {normalizeIsbn} from '../../lib/isbnLookup';
import {Modal} from '../ui/Modal';
import {StarRating} from '../ui/StarRating';
import {BookCover} from '../ui/BookCover';

const PALETTES: CoverPalette[] = ['navy', 'forest', 'ivory', 'umber', 'slate', 'plum'];

interface BookFormModalProps {
  open: boolean;
  onClose: () => void;
  editingBook?: Book | null;
  initialValues?: Partial<Omit<Book, 'id' | 'dateAdded' | 'updatedAt'>> | null;
  onSaved?: (book: Book) => void;
}

export const BookFormModal: React.FC<BookFormModalProps> = ({
  open,
  onClose,
  editingBook,
  initialValues,
  onSaved,
}) => {
  const {state, t, addBook, updateBook, notify} = useBookhaven();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [isbn, setIsbn] = useState('');
  const [genre, setGenre] = useState('');
  const [publisher, setPublisher] = useState('');
  const [publicationYear, setPublicationYear] = useState('');
  const [totalPages, setTotalPages] = useState('');
  const [currentPage, setCurrentPage] = useState('0');
  const [status, setStatus] = useState<ReadingStatus>('unread');
  const [rating, setRating] = useState(0);
  const [startDate, setStartDate] = useState('');
  const [completionDate, setCompletionDate] = useState('');
  const [coverUrl, setCoverUrl] = useState('');
  const [coverPalette, setCoverPalette] = useState<CoverPalette>('navy');
  const [review, setReview] = useState('');
  const [notes, setNotes] = useState('');
  const [isFavorite, setIsFavorite] = useState(false);
  const [compressing, setCompressing] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setError('');
    if (editingBook) {
      setTitle(editingBook.title);
      setAuthor(editingBook.author);
      setIsbn(editingBook.isbn);
      setGenre(editingBook.genre);
      setPublisher(editingBook.publisher);
      setPublicationYear(editingBook.publicationYear ? String(editingBook.publicationYear) : '');
      setTotalPages(editingBook.totalPages ? String(editingBook.totalPages) : '');
      setCurrentPage(String(editingBook.currentPage));
      setStatus(editingBook.status);
      setRating(editingBook.rating);
      setStartDate(editingBook.startDate);
      setCompletionDate(editingBook.completionDate);
      setCoverUrl(editingBook.coverUrl);
      setCoverPalette(editingBook.coverPalette);
      setReview(editingBook.review);
      setNotes(editingBook.notes);
      setIsFavorite(editingBook.isFavorite);
    } else {
      setTitle(initialValues?.title || '');
      setAuthor(initialValues?.author || '');
      setIsbn(initialValues?.isbn || '');
      setGenre(initialValues?.genre || '');
      setPublisher(initialValues?.publisher || '');
      setPublicationYear(
        initialValues?.publicationYear ? String(initialValues.publicationYear) : ''
      );
      setTotalPages(initialValues?.totalPages ? String(initialValues.totalPages) : '');
      setCurrentPage(String(initialValues?.currentPage ?? 0));
      setStatus(initialValues?.status || 'unread');
      setRating(initialValues?.rating || 0);
      setStartDate(initialValues?.startDate || '');
      setCompletionDate(initialValues?.completionDate || '');
      setCoverUrl(initialValues?.coverUrl || '');
      setCoverPalette(initialValues?.coverPalette || PALETTES[Math.floor(Math.random() * PALETTES.length)]);
      setReview(initialValues?.review || '');
      setNotes(initialValues?.notes || '');
      setIsFavorite(initialValues?.isFavorite || false);
    }
  }, [open, editingBook, initialValues]);

  const duplicateBook = useMemo(() => {
    const clean = normalizeIsbn(isbn);
    if (!clean || clean.length < 10) return null;
    return (
      state.books.find(
        (b) => normalizeIsbn(b.isbn) === clean && (!editingBook || b.id !== editingBook.id)
      ) || null
    );
  }, [isbn, state.books, editingBook]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCompressing(true);
    try {
      const compressed = await compressImageFile(file, 480, 720, 0.78);
      setCoverUrl(compressed);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Upload failed', 'error');
    } finally {
      setCompressing(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!title.trim()) {
      setError(t.bookForm.titleRequired);
      return;
    }
    if (!author.trim()) {
      setError(t.bookForm.authorRequired);
      return;
    }
    const parsedTotal = totalPages.trim() ? Number(totalPages) : 0;
    const parsedCurrent = currentPage.trim() ? Number(currentPage) : 0;
    if (totalPages.trim() && (Number.isNaN(parsedTotal) || parsedTotal < 1)) {
      setError(t.bookForm.invalidPages);
      return;
    }
    if (parsedTotal > 0 && parsedCurrent > parsedTotal) {
      setError(t.bookForm.invalidCurrentPage);
      return;
    }
    const parsedYear = publicationYear.trim() ? Number(publicationYear) : null;
    if (
      publicationYear.trim() &&
      (Number.isNaN(parsedYear) || !Number.isInteger(parsedYear) || (parsedYear ?? 0) < 0 || (parsedYear ?? 0) > 2100)
    ) {
      setError(t.bookForm.invalidYear);
      return;
    }

    const payload = {
      title: title.trim(),
      author: author.trim(),
      isbn: normalizeIsbn(isbn),
      genre: genre.trim(),
      publisher: publisher.trim(),
      publicationYear: parsedYear,
      totalPages: Math.max(0, Math.round(parsedTotal)),
      currentPage: Math.max(0, Math.round(parsedCurrent)),
      status,
      rating,
      coverUrl: coverUrl.trim(),
      coverPalette,
      startDate,
      completionDate,
      review: review.trim(),
      notes: notes.trim(),
      isFavorite,
    };

    if (editingBook) {
      updateBook(editingBook.id, payload);
      onSaved?.({...editingBook, ...payload});
    } else {
      const created = addBook(payload);
      onSaved?.(created);
    }
    onClose();
  };

  const inputCls =
    'h-10 w-full rounded-lg border border-[#111B2E]/15 bg-white px-3 text-sm text-[#111B2E] placeholder:text-[#111B2E]/40 focus:border-[#C6A979] focus:outline-none dark:border-[#F4EFE7]/15 dark:bg-[#0B111C] dark:text-[#F4EFE7] dark:placeholder:text-[#F4EFE7]/35';
  const labelCls = 'mb-1.5 block text-xs font-medium text-[#111B2E]/75 dark:text-[#F4EFE7]/75';

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editingBook ? t.bookForm.editTitle : t.bookForm.addTitle}
      maxWidth="xl"
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        {error && (
          <div className="rounded-lg border border-[#8F2D2D]/30 bg-[#8F2D2D]/10 px-3.5 py-2.5 text-sm text-[#8F2D2D] dark:text-[#F3B0B0]">
            {error}
          </div>
        )}

        {duplicateBook && (
          <div className="rounded-lg border border-[#C6A979]/40 bg-[#C6A979]/10 px-3.5 py-2.5 text-sm text-[#755A31] dark:text-[#E5CCA0]">
            {t.bookForm.duplicateWarning} <strong>{duplicateBook.title}</strong>
          </div>
        )}

        {/* Cover preview & upload */}
        <div className="flex flex-col gap-5 sm:flex-row">
          <div className="flex shrink-0 flex-col items-center gap-2">
            <BookCover
              title={title || 'bookhaven.'}
              author={author || ''}
              coverUrl={coverUrl}
              palette={coverPalette}
              size="md"
              className="w-28 sm:w-32"
            />
            <div className="flex items-center gap-1.5">
              {PALETTES.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setCoverPalette(p)}
                  aria-label={`Style ${p}`}
                  className={`h-5 w-5 rounded-full border transition-transform ${
                    coverPalette === p ? 'scale-110 ring-2 ring-[#C6A979] ring-offset-1' : 'border-black/15'
                  } ${
                    p === 'navy'
                      ? 'bg-[#111B2E]'
                      : p === 'forest'
                      ? 'bg-[#223F35]'
                      : p === 'ivory'
                      ? 'bg-[#EAE3D5]'
                      : p === 'umber'
                      ? 'bg-[#3A2A20]'
                      : p === 'slate'
                      ? 'bg-[#2A3746]'
                      : 'bg-[#2C1E2B]'
                  }`}
                />
              ))}
            </div>
          </div>

          <div className="flex-1 space-y-3.5">
            <div>
              <label className={labelCls}>
                {t.bookForm.title} <span className="text-[#C6A979]">*</span>
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className={inputCls}
                required
              />
            </div>
            <div>
              <label className={labelCls}>
                {t.bookForm.author} <span className="text-[#C6A979]">*</span>
              </label>
              <input
                type="text"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                className={inputCls}
                required
              />
            </div>
            <div>
              <label className={labelCls}>{t.bookForm.coverImage}</label>
              <div className="flex flex-wrap gap-2">
                <input
                  type="url"
                  value={coverUrl.startsWith('data:') ? '' : coverUrl}
                  onChange={(e) => setCoverUrl(e.target.value)}
                  placeholder={t.bookForm.coverUrl}
                  className={`${inputCls} min-w-0 flex-1`}
                />
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleUpload}
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={compressing}
                  className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-lg border border-[#111B2E]/15 px-3 text-xs font-medium text-[#111B2E] hover:bg-[#111B2E]/5 dark:border-[#F4EFE7]/15 dark:text-[#F4EFE7] dark:hover:bg-[#F4EFE7]/8"
                >
                  <ImagePlus className="h-4 w-4" />
                  {compressing ? t.bookForm.compressing : t.bookForm.uploadCover}
                </button>
                {coverUrl && (
                  <button
                    type="button"
                    onClick={() => setCoverUrl('')}
                    aria-label={t.bookForm.removeCover}
                    className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#111B2E]/15 text-[#111B2E]/65 hover:text-[#8F2D2D] dark:border-[#F4EFE7]/15 dark:text-[#F4EFE7]/65"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Metadata grid */}
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          <div>
            <label className={labelCls}>{t.bookForm.isbn}</label>
            <input
              type="text"
              value={isbn}
              onChange={(e) => setIsbn(e.target.value)}
              placeholder="9780143127741"
              className={`${inputCls} tabular-nums`}
            />
          </div>
          <div>
            <label className={labelCls}>{t.bookForm.genre}</label>
            <input
              type="text"
              list="bookhaven-genres"
              value={genre}
              onChange={(e) => setGenre(e.target.value)}
              className={inputCls}
            />
            <datalist id="bookhaven-genres">
              {GENRE_SUGGESTIONS.map((g) => (
                <option key={g} value={g} />
              ))}
            </datalist>
          </div>
          <div>
            <label className={labelCls}>{t.bookForm.publisher}</label>
            <input
              type="text"
              value={publisher}
              onChange={(e) => setPublisher(e.target.value)}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>{t.bookForm.publicationYear}</label>
            <input
              type="number"
              value={publicationYear}
              onChange={(e) => setPublicationYear(e.target.value)}
              placeholder="2020"
              className={`${inputCls} tabular-nums`}
            />
          </div>
          <div>
            <label className={labelCls}>{t.bookForm.status}</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as ReadingStatus)}
              className={inputCls}
            >
              {READING_STATUS_ORDER.map((s) => (
                <option key={s} value={s}>
                  {t.status[s]}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelCls}>{t.bookForm.rating}</label>
            <div className="flex h-10 items-center">
              <StarRating value={rating} onChange={setRating} size="md" />
            </div>
          </div>
          <div>
            <label className={labelCls}>{t.bookForm.totalPages}</label>
            <input
              type="number"
              min={0}
              value={totalPages}
              onChange={(e) => setTotalPages(e.target.value)}
              className={`${inputCls} tabular-nums`}
            />
          </div>
          <div>
            <label className={labelCls}>{t.bookForm.currentPage}</label>
            <input
              type="number"
              min={0}
              value={currentPage}
              onChange={(e) => setCurrentPage(e.target.value)}
              className={`${inputCls} tabular-nums`}
            />
          </div>
          <div>
            <label className={labelCls}>{t.bookForm.startDate}</label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>{t.bookForm.completionDate}</label>
            <input
              type="date"
              value={completionDate}
              onChange={(e) => setCompletionDate(e.target.value)}
              className={inputCls}
            />
          </div>
        </div>

        <div>
          <label className={labelCls}>{t.bookForm.review}</label>
          <textarea
            rows={3}
            value={review}
            onChange={(e) => setReview(e.target.value)}
            className="w-full rounded-lg border border-[#111B2E]/15 bg-white px-3 py-2.5 text-sm text-[#111B2E] placeholder:text-[#111B2E]/40 focus:border-[#C6A979] focus:outline-none dark:border-[#F4EFE7]/15 dark:bg-[#0B111C] dark:text-[#F4EFE7] dark:placeholder:text-[#F4EFE7]/35"
          />
        </div>
        <div>
          <label className={labelCls}>{t.bookForm.notes}</label>
          <textarea
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="w-full rounded-lg border border-[#111B2E]/15 bg-white px-3 py-2.5 text-sm text-[#111B2E] placeholder:text-[#111B2E]/40 focus:border-[#C6A979] focus:outline-none dark:border-[#F4EFE7]/15 dark:bg-[#0B111C] dark:text-[#F4EFE7] dark:placeholder:text-[#F4EFE7]/35"
          />
        </div>

        <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm text-[#111B2E]/85 dark:text-[#F4EFE7]/85">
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
            onClick={onClose}
            className="h-10 rounded-lg border border-[#111B2E]/15 px-5 text-sm font-medium text-[#111B2E] hover:bg-[#111B2E]/5 dark:border-[#F4EFE7]/20 dark:text-[#F4EFE7] dark:hover:bg-[#F4EFE7]/8"
          >
            {t.common.cancel}
          </button>
          <button
            type="submit"
            className="h-10 rounded-lg bg-[#111B2E] px-6 text-sm font-medium text-[#FAF7F2] transition-colors hover:bg-[#182640] dark:bg-[#C6A979] dark:text-[#0B111C] dark:hover:bg-[#DFC9A1]"
          >
            {t.common.save}
          </button>
        </div>
      </form>
    </Modal>
  );
};
