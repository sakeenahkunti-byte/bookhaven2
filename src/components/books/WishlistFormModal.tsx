import React, {useEffect, useRef, useState} from 'react';
import {ImagePlus, Trash2} from 'lucide-react';
import {CoverPalette, WishlistItem} from '../../types';
import {useBookhaven} from '../../context/BookhavenContext';
import {compressImageFile} from '../../lib/imageUtils';
import {Modal} from '../ui/Modal';
import {BookCover} from '../ui/BookCover';

const PALETTES: CoverPalette[] = ['navy', 'forest', 'ivory', 'umber', 'slate', 'plum'];

interface WishlistFormModalProps {
  open: boolean;
  onClose: () => void;
  editingItem?: WishlistItem | null;
}

export const WishlistFormModal: React.FC<WishlistFormModalProps> = ({
  open,
  onClose,
  editingItem,
}) => {
  const {t, addWishlistItem, updateWishlistItem, notify} = useBookhaven();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [isbn, setIsbn] = useState('');
  const [price, setPrice] = useState('');
  const [storeOrUrl, setStoreOrUrl] = useState('');
  const [coverUrl, setCoverUrl] = useState('');
  const [coverPalette, setCoverPalette] = useState<CoverPalette>('navy');
  const [notes, setNotes] = useState('');
  const [compressing, setCompressing] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setError('');
    if (editingItem) {
      setTitle(editingItem.title);
      setAuthor(editingItem.author);
      setIsbn(editingItem.isbn);
      setPrice(editingItem.price);
      setStoreOrUrl(editingItem.storeOrUrl);
      setCoverUrl(editingItem.coverUrl);
      setCoverPalette(editingItem.coverPalette);
      setNotes(editingItem.notes);
    } else {
      setTitle('');
      setAuthor('');
      setIsbn('');
      setPrice('');
      setStoreOrUrl('');
      setCoverUrl('');
      setCoverPalette(PALETTES[Math.floor(Math.random() * PALETTES.length)]);
      setNotes('');
    }
  }, [open, editingItem]);

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCompressing(true);
    try {
      const dataUrl = await compressImageFile(file, 480, 0.8);
      setCoverUrl(dataUrl);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Unable to load cover image.', 'error');
    } finally {
      setCompressing(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError(t.bookForm.titleRequired);
      return;
    }

    const payload = {
      title: title.trim(),
      author: author.trim(),
      isbn: isbn.trim(),
      price: price.trim(),
      storeOrUrl: storeOrUrl.trim(),
      coverUrl: coverUrl.trim(),
      coverPalette,
      notes: notes.trim(),
    };

    if (editingItem) {
      updateWishlistItem(editingItem.id, payload);
    } else {
      addWishlistItem(payload);
    }
    onClose();
  };

  const inputCls =
    'h-10 w-full rounded-lg border border-[#111B2E]/15 bg-[#FDFBF8] px-3 text-sm text-[#111B2E] placeholder:text-[#111B2E]/40 focus:border-[#C6A979] focus:outline-none dark:border-[#F4EFE7]/15 dark:bg-[#0B111C] dark:text-[#F4EFE7] dark:placeholder:text-[#F4EFE7]/35';
  const labelCls = 'mb-1.5 block text-xs font-medium text-[#111B2E]/70 dark:text-[#F4EFE7]/70';

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editingItem ? t.wishlist.editTitle : t.wishlist.addTitle}
      maxWidth="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="flex flex-col gap-5 sm:flex-row">
          {/* Cover Preview & Upload */}
          <div className="flex flex-col items-center gap-3 sm:w-32 shrink-0">
            <BookCover
              title={title || 'bookhaven.'}
              author={author}
              coverUrl={coverUrl}
              palette={coverPalette}
              size="md"
              className="w-28 sm:w-full"
            />
            <div className="flex items-center gap-1.5">
              {PALETTES.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setCoverPalette(p)}
                  aria-label={`Palette ${p}`}
                  className={`h-4 w-4 rounded-full border ${
                    coverPalette === p
                      ? 'ring-2 ring-[#C6A979] ring-offset-1 dark:ring-offset-[#121B2B]'
                      : 'border-black/15'
                  } ${
                    p === 'navy'
                      ? 'bg-[#111B2E]'
                      : p === 'forest'
                      ? 'bg-[#223F35]'
                      : p === 'ivory'
                      ? 'bg-[#EAE1D4]'
                      : p === 'umber'
                      ? 'bg-[#5A4231]'
                      : p === 'slate'
                      ? 'bg-[#364252]'
                      : 'bg-[#42283A]'
                  }`}
                />
              ))}
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleCoverUpload}
              className="hidden"
            />
            <div className="flex w-full gap-1.5">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={compressing}
                className="inline-flex h-8 flex-1 items-center justify-center gap-1 rounded-lg border border-[#111B2E]/15 px-2 text-[11px] font-medium hover:bg-[#111B2E]/5 dark:border-[#F4EFE7]/15 dark:hover:bg-[#F4EFE7]/8"
              >
                <ImagePlus className="h-3.5 w-3.5" />
                {compressing ? '...' : t.bookForm.uploadCover}
              </button>
              {coverUrl && (
                <button
                  type="button"
                  onClick={() => setCoverUrl('')}
                  aria-label={t.common.delete}
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-red-500/30 text-red-600 hover:bg-red-500/10"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Core Purchase Metadata */}
          <div className="flex-1 space-y-3.5">
            <div>
              <label className={labelCls}>
                {t.bookForm.title} <span className="text-[#C49B9E]">*</span>
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (error) setError('');
                }}
                className={inputCls}
                autoFocus
              />
              {error && <p className="mt-1 text-xs text-red-600 dark:text-red-400">{error}</p>}
            </div>

            <div>
              <label className={labelCls}>{t.bookForm.author}</label>
              <input
                type="text"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                className={inputCls}
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className={labelCls}>{t.bookForm.isbn}</label>
                <input
                  type="text"
                  value={isbn}
                  onChange={(e) => setIsbn(e.target.value)}
                  className={`${inputCls} tabular-nums`}
                  placeholder="978..."
                />
              </div>
              <div>
                <label className={labelCls}>{t.wishlist.priceLabel}</label>
                <input
                  type="text"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  className={`${inputCls} tabular-nums`}
                  placeholder={t.wishlist.pricePlaceholder}
                />
              </div>
            </div>

            <div>
              <label className={labelCls}>{t.wishlist.storeLabel}</label>
              <input
                type="text"
                value={storeOrUrl}
                onChange={(e) => setStoreOrUrl(e.target.value)}
                className={inputCls}
                placeholder={t.wishlist.storePlaceholder}
              />
            </div>
          </div>
        </div>

        <div>
          <label className={labelCls}>{t.bookForm.notes}</label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={3}
            className="w-full rounded-lg border border-[#111B2E]/15 bg-[#FDFBF8] p-3 text-sm text-[#111B2E] focus:border-[#C6A979] focus:outline-none dark:border-[#F4EFE7]/15 dark:bg-[#0B111C] dark:text-[#F4EFE7]"
          />
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-[#111B2E]/10 pt-4 dark:border-[#F4EFE7]/10">
          <button
            type="button"
            onClick={onClose}
            className="h-10 rounded-lg px-4 text-sm font-medium text-[#111B2E]/70 hover:bg-[#111B2E]/5 dark:text-[#F4EFE7]/70 dark:hover:bg-[#F4EFE7]/8"
          >
            {t.common.cancel}
          </button>
          <button
            type="submit"
            className="h-10 rounded-lg bg-[#111B2E] px-5 text-sm font-medium text-[#FAF7F2] hover:bg-[#182640] dark:bg-[#C6A979] dark:text-[#0B111C] dark:hover:bg-[#DFC9A1]"
          >
            {t.common.save}
          </button>
        </div>
      </form>
    </Modal>
  );
};
