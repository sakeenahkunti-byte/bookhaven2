import React, {useMemo, useState} from 'react';
import {
  Check,
  ExternalLink,
  Pencil,
  Plus,
  ShoppingBag,
  Store,
  Trash2,
} from 'lucide-react';
import {Book, READING_STATUS_ORDER, ReadingStatus, WishlistItem} from '../../types';
import {useBookhaven} from '../../context/BookhavenContext';
import {BookCover} from '../ui/BookCover';
import {EmptyState} from '../ui/EmptyState';
import {Modal} from '../ui/Modal';
import {ConfirmDialog} from '../ui/ConfirmDialog';
import {WishlistFormModal} from './WishlistFormModal';

interface WishlistSectionProps {
  search: string;
  onPurchased?: (book: Book) => void;
}

function isSafeHttpUrl(raw: string): boolean {
  try {
    const u = new URL(raw.trim());
    return u.protocol === 'https:' || u.protocol === 'http:';
  } catch {
    return false;
  }
}

export const WishlistSection: React.FC<WishlistSectionProps> = ({search, onPurchased}) => {
  const {state, t, deleteWishlistItem, purchaseWishlistItem} = useBookhaven();
  const [formOpen, setFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<WishlistItem | null>(null);
  const [deletingItem, setDeletingItem] = useState<WishlistItem | null>(null);
  const [purchasingItem, setPurchasingItem] = useState<WishlistItem | null>(null);
  const [initialStatus, setInitialStatus] = useState<ReadingStatus>('unread');

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.wishlist.filter((item) => {
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.author.toLowerCase().includes(q) ||
        item.storeOrUrl.toLowerCase().includes(q) ||
        item.isbn.toLowerCase().includes(q)
      );
    });
  }, [state.wishlist, search]);

  const openPurchaseModal = (item: WishlistItem) => {
    setInitialStatus('unread'); // Default to "Belum Dibaca"
    setPurchasingItem(item);
  };

  const handleConfirmPurchase = () => {
    if (!purchasingItem) return;
    const created = purchaseWishlistItem(purchasingItem.id, initialStatus);
    setPurchasingItem(null);
    if (created && onPurchased) {
      onPurchased(created);
    }
  };

  return (
    <div className="space-y-5">
      {/* Subtle section header clarifying Wishlist is separate from owned books */}
      <div className="flex flex-col gap-3 rounded-2xl border border-[#C6A979]/25 bg-[#FDFBF8] p-4 dark:border-[#C6A979]/20 dark:bg-[#121B2B] sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#C6A979]/14 text-[#8E7142] dark:text-[#DFC9A1]">
            <ShoppingBag className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-display text-base font-semibold">{t.wishlist.title}</h2>
            <p className="mt-0.5 text-xs leading-relaxed text-[#6F6358] dark:text-[#A59789]">
              {t.wishlist.subtitle}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            setEditingItem(null);
            setFormOpen(true);
          }}
          className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-lg bg-[#111B2E] px-4 text-xs font-medium text-[#FAF7F2] transition-colors hover:bg-[#182640] dark:bg-[#C6A979] dark:text-[#0B111C] dark:hover:bg-[#DFC9A1]"
        >
          <Plus className="h-4 w-4" />
          {t.wishlist.addButton}
        </button>
      </div>

      {/* Wishlist Grid / Empty */}
      {state.wishlist.length === 0 ? (
        <EmptyState
          icon={ShoppingBag}
          title={t.wishlist.emptyTitle}
          description={t.wishlist.emptyDesc}
          action={
            <button
              type="button"
              onClick={() => {
                setEditingItem(null);
                setFormOpen(true);
              }}
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#111B2E] px-5 text-sm font-medium text-[#FAF7F2] dark:bg-[#C6A979] dark:text-[#0B111C]"
            >
              <Plus className="h-4 w-4" />
              {t.wishlist.addButton}
            </button>
          }
        />
      ) : filteredItems.length === 0 ? (
        <EmptyState
          icon={ShoppingBag}
          title={t.common.noResults}
          description=""
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filteredItems.map((item) => {
            const hasUrl = Boolean(item.storeOrUrl && isSafeHttpUrl(item.storeOrUrl));
            return (
              <article
                key={item.id}
                className="flex flex-col gap-4 rounded-2xl border border-[#111B2E]/10 bg-[#FDFBF8] p-4 transition-colors hover:border-[#C6A979]/45 dark:border-[#F4EFE7]/10 dark:bg-[#121B2B] sm:p-5"
              >
                <div className="flex gap-4">
                  <div className="w-20 shrink-0 sm:w-24">
                    <BookCover
                      title={item.title}
                      author={item.author}
                      coverUrl={item.coverUrl}
                      palette={item.coverPalette}
                      size="sm"
                    />
                  </div>
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <h3 className="font-serif-editorial text-base font-semibold leading-snug text-[#111B2E] dark:text-[#F4EFE7] sm:text-lg">
                      {item.title}
                    </h3>
                    {item.author && (
                      <p className="truncate text-xs text-[#6F6358] dark:text-[#A59789]">
                        {item.author}
                      </p>
                    )}

                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-1 text-xs">
                      {item.price && (
                        <span className="font-display font-semibold tabular-nums text-[#223F35] dark:text-[#DFC9A1]">
                          {item.price}
                        </span>
                      )}
                      {item.storeOrUrl &&
                        (hasUrl ? (
                          <a
                            href={item.storeOrUrl.trim()}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[#8E7142] hover:underline dark:text-[#DFC9A1]"
                          >
                            <ExternalLink className="h-3 w-3" />
                            <span>{t.wishlist.openLink}</span>
                          </a>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[#6F6358] dark:text-[#A59789]">
                            <Store className="h-3 w-3" />
                            <span className="truncate max-w-[180px]">{item.storeOrUrl}</span>
                          </span>
                        ))}
                    </div>

                    {item.isbn && (
                      <p className="text-[11px] tabular-nums text-[#111B2E]/50 dark:text-[#F4EFE7]/50">
                        ISBN {item.isbn}
                      </p>
                    )}

                    {item.notes && (
                      <p className="line-clamp-2 pt-1 text-xs leading-relaxed text-[#111B2E]/70 dark:text-[#F4EFE7]/70">
                        {item.notes}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#111B2E]/8 pt-3 dark:border-[#F4EFE7]/8">
                  <button
                    type="button"
                    onClick={() => openPurchaseModal(item)}
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#223F35] px-3.5 text-xs font-medium text-[#FAF7F2] transition-colors hover:bg-[#2E5547] dark:bg-[#C6A979] dark:text-[#0B111C] dark:hover:bg-[#DFC9A1]"
                  >
                    <Check className="h-3.5 w-3.5" />
                    <span>{t.wishlist.markPurchased}</span>
                  </button>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingItem(item);
                        setFormOpen(true);
                      }}
                      aria-label={t.common.edit}
                      className="flex h-9 w-9 items-center justify-center rounded-lg text-[#6F6358] transition-colors hover:bg-[#111B2E]/6 hover:text-[#111B2E] dark:text-[#A59789] dark:hover:bg-[#F4EFE7]/8 dark:hover:text-[#F4EFE7]"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeletingItem(item)}
                      aria-label={t.common.delete}
                      className="flex h-9 w-9 items-center justify-center rounded-lg text-[#6F6358] transition-colors hover:bg-red-500/10 hover:text-red-600 dark:text-[#A59789] dark:hover:text-red-400"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Add / Edit Wishlist Modal */}
      <WishlistFormModal
        open={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditingItem(null);
        }}
        editingItem={editingItem}
      />

      {/* Mark as Purchased Modal (Choose Initial Reading Status, Default: Belum Dibaca) */}
      <Modal
        open={Boolean(purchasingItem)}
        onClose={() => setPurchasingItem(null)}
        title={t.wishlist.purchaseTitle}
        maxWidth="md"
      >
        {purchasingItem && (
          <div className="space-y-5">
            <div className="flex items-center gap-3.5 rounded-xl border border-[#111B2E]/10 bg-[#FAF7F2] p-3 dark:border-[#F4EFE7]/10 dark:bg-[#0B111C]">
              <BookCover
                title={purchasingItem.title}
                author={purchasingItem.author}
                coverUrl={purchasingItem.coverUrl}
                palette={purchasingItem.coverPalette}
                size="sm"
                className="w-12 shrink-0"
              />
              <div className="min-w-0">
                <p className="truncate font-serif-editorial text-sm font-semibold">
                  {purchasingItem.title}
                </p>
                {purchasingItem.author && (
                  <p className="truncate text-xs text-[#6F6358] dark:text-[#A59789]">
                    {purchasingItem.author}
                  </p>
                )}
              </div>
            </div>

            <p className="text-xs leading-relaxed text-[#6F6358] dark:text-[#A59789]">
              {t.wishlist.purchaseDesc}
            </p>

            <div className="space-y-2">
              <p className="text-xs font-medium text-[#111B2E]/75 dark:text-[#F4EFE7]/75">
                {t.wishlist.initialStatusLabel}
              </p>
              <div className="grid grid-cols-1 gap-2">
                {READING_STATUS_ORDER.map((s) => {
                  const selected = initialStatus === s;
                  return (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setInitialStatus(s)}
                      className={`flex h-11 items-center justify-between rounded-xl border px-4 text-sm font-medium transition-colors ${
                        selected
                          ? 'border-[#111B2E] bg-[#111B2E] text-[#FAF7F2] dark:border-[#C6A979] dark:bg-[#C6A979] dark:text-[#0B111C]'
                          : 'border-[#111B2E]/15 text-[#111B2E] hover:bg-[#111B2E]/5 dark:border-[#F4EFE7]/15 dark:text-[#F4EFE7] dark:hover:bg-[#F4EFE7]/8'
                      }`}
                    >
                      <span>{t.status[s]}</span>
                      {selected && <Check className="h-4 w-4" />}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 border-t border-[#111B2E]/10 pt-4 dark:border-[#F4EFE7]/10">
              <button
                type="button"
                onClick={() => setPurchasingItem(null)}
                className="h-10 rounded-lg px-4 text-sm font-medium text-[#111B2E]/70 hover:bg-[#111B2E]/5 dark:text-[#F4EFE7]/70 dark:hover:bg-[#F4EFE7]/8"
              >
                {t.common.cancel}
              </button>
              <button
                type="button"
                onClick={handleConfirmPurchase}
                className="h-10 rounded-lg bg-[#223F35] px-5 text-sm font-medium text-[#FAF7F2] hover:bg-[#2E5547] dark:bg-[#C6A979] dark:text-[#0B111C] dark:hover:bg-[#DFC9A1]"
              >
                {t.wishlist.confirmPurchase}
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        open={Boolean(deletingItem)}
        title={t.wishlist.deleteTitle}
        description={t.wishlist.deleteDesc}
        confirmLabel={t.common.delete}
        cancelLabel={t.common.cancel}
        destructive
        onClose={() => setDeletingItem(null)}
        onConfirm={() => {
          if (deletingItem) {
            deleteWishlistItem(deletingItem.id);
          }
        }}
      />
    </div>
  );
};
