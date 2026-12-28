import React, {useState} from 'react';
import {ArrowLeft, Check, Edit3, FolderHeart, Plus, Trash2, X} from 'lucide-react';
import {Book, Collection} from '../../types';
import {useBookhaven} from '../../context/BookhavenContext';
import {BookCover} from '../ui/BookCover';
import {Modal} from '../ui/Modal';
import {ConfirmDialog} from '../ui/ConfirmDialog';
import {EmptyState} from '../ui/EmptyState';

interface CollectionsViewProps {
  onSelectBook: (book: Book) => void;
}

export const CollectionsView: React.FC<CollectionsViewProps> = ({onSelectBook}) => {
  const {
    state,
    t,
    addCollection,
    updateCollection,
    toggleBookInCollection,
    deleteCollection,
  } = useBookhaven();

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [manageOpen, setManageOpen] = useState(false);
  const [editing, setEditing] = useState<Collection | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Collection | null>(null);

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');

  const selectedCollection = selectedId
    ? state.collections.find((c) => c.id === selectedId) || null
    : null;

  const openNew = () => {
    setEditing(null);
    setName('');
    setDescription('');
    setError('');
    setModalOpen(true);
  };

  const openEdit = (col: Collection) => {
    setEditing(col);
    setName(col.name);
    setDescription(col.description);
    setError('');
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError(t.collections.nameRequired);
      return;
    }
    if (editing) {
      updateCollection(editing.id, {name: name.trim(), description: description.trim()});
    } else {
      addCollection(name.trim(), description.trim());
    }
    setModalOpen(false);
  };

  const inputCls =
    'h-10 w-full rounded-lg border border-[#111B2E]/15 bg-white px-3 text-sm focus:border-[#C6A979] focus:outline-none dark:border-[#F4EFE7]/15 dark:bg-[#0B111C]';

  if (selectedCollection) {
    const books = selectedCollection.bookIds
      .map((id) => state.books.find((b) => b.id === id))
      .filter((b): b is Book => !!b);

    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setSelectedId(null)}
            className="inline-flex h-10 items-center gap-2 rounded-lg px-2 text-sm font-medium text-[#111B2E]/75 hover:bg-[#111B2E]/6 dark:text-[#F4EFE7]/75"
          >
            <ArrowLeft className="h-4 w-4" />
            {t.common.back}
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setManageOpen(true)}
              className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-[#111B2E] px-4 text-xs font-medium text-[#FAF7F2] dark:bg-[#C6A979] dark:text-[#0B111C]"
            >
              <Plus className="h-4 w-4" />
              {t.collections.manageBooks}
            </button>
            <button
              type="button"
              onClick={() => openEdit(selectedCollection)}
              aria-label={t.common.edit}
              className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#111B2E]/15 dark:border-[#F4EFE7]/15"
            >
              <Edit3 className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setDeleteTarget(selectedCollection)}
              aria-label={t.common.delete}
              className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#111B2E]/15 hover:text-[#8F2D2D] dark:border-[#F4EFE7]/15"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div>
          <h1 className="font-display text-3xl font-semibold tracking-tight">
            {selectedCollection.name}
          </h1>
          {selectedCollection.description && (
            <p className="mt-1.5 max-w-2xl text-sm text-[#111B2E]/70 dark:text-[#F4EFE7]/70">
              {selectedCollection.description}
            </p>
          )}
          <p className="mt-2 text-xs tabular-nums text-[#111B2E]/55 dark:text-[#F4EFE7]/55">
            {books.length} {books.length === 1 ? t.common.book : t.common.books}
          </p>
        </div>

        {books.length === 0 ? (
          <EmptyState
            icon={FolderHeart}
            title={t.collections.noBooks}
            description=""
            action={
              <button
                type="button"
                onClick={() => setManageOpen(true)}
                className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#111B2E] px-5 text-sm font-medium text-[#FAF7F2] dark:bg-[#C6A979] dark:text-[#0B111C]"
              >
                <Plus className="h-4 w-4" />
                {t.collections.addBooks}
              </button>
            }
          />
        ) : (
          <div className="grid grid-cols-2 gap-x-5 gap-y-8 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {books.map((book) => (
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
                    onClick={() => toggleBookInCollection(selectedCollection.id, book.id)}
                    aria-label={t.collections.removeBook}
                    className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-[#0B111C]/65 text-white hover:bg-[#8F2D2D]"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectBook(book)}
                  className="mt-2.5 text-left"
                >
                  <p className="truncate font-serif-editorial text-sm font-semibold">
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

        {/* Manage Books Modal */}
        <Modal
          open={manageOpen}
          onClose={() => setManageOpen(false)}
          title={t.collections.manageBooks}
          maxWidth="md"
        >
          <div className="divide-y divide-[#111B2E]/10 dark:divide-[#F4EFE7]/10">
            {state.books.length === 0 ? (
              <p className="py-4 text-sm text-[#111B2E]/60 dark:text-[#F4EFE7]/60">
                {t.library.emptyTitle}
              </p>
            ) : (
              state.books.map((book) => {
                const included = selectedCollection.bookIds.includes(book.id);
                return (
                  <button
                    key={book.id}
                    type="button"
                    onClick={() => toggleBookInCollection(selectedCollection.id, book.id)}
                    className="flex w-full items-center justify-between gap-3 py-3 text-left"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">{book.title}</p>
                      <p className="truncate text-xs text-[#111B2E]/60 dark:text-[#F4EFE7]/60">
                        {book.author}
                      </p>
                    </div>
                    <span
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md border ${
                        included
                          ? 'border-[#223F35] bg-[#223F35] text-white dark:border-[#C6A979] dark:bg-[#C6A979] dark:text-[#0B111C]'
                          : 'border-[#111B2E]/20 dark:border-[#F4EFE7]/20'
                      }`}
                    >
                      {included && <Check className="h-3.5 w-3.5" />}
                    </span>
                  </button>
                );
              })
            )}
          </div>
        </Modal>

        <Modal
          open={modalOpen}
          onClose={() => setModalOpen(false)}
          title={t.collections.edit}
          maxWidth="sm"
        >
          <form onSubmit={handleSave} className="space-y-4">
            {error && <p className="text-xs text-[#8F2D2D]">{error}</p>}
            <div>
              <label className="mb-1.5 block text-xs font-medium">{t.collections.name}</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className={inputCls}
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium">
                {t.collections.description}
              </label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full rounded-lg border border-[#111B2E]/15 bg-white px-3 py-2 text-sm dark:border-[#F4EFE7]/15 dark:bg-[#0B111C]"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="h-10 rounded-lg border border-[#111B2E]/15 px-4 text-sm font-medium"
              >
                {t.common.cancel}
              </button>
              <button
                type="submit"
                className="h-10 rounded-lg bg-[#111B2E] px-5 text-sm font-medium text-[#FAF7F2] dark:bg-[#C6A979] dark:text-[#0B111C]"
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
            if (deleteTarget) {
              deleteCollection(deleteTarget.id);
              setSelectedId(null);
            }
          }}
          title={t.collections.deleteTitle}
          description={t.collections.deleteDesc}
          confirmLabel={t.common.delete}
          cancelLabel={t.common.cancel}
          destructive
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-semibold tracking-tight">
            {t.collections.title}
          </h1>
          <p className="mt-1 text-xs tabular-nums text-[#111B2E]/60 dark:text-[#F4EFE7]/60">
            {state.collections.length}
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#111B2E] px-4 text-xs font-medium text-[#FAF7F2] hover:bg-[#182640] dark:bg-[#C6A979] dark:text-[#0B111C]"
        >
          <Plus className="h-4 w-4" />
          {t.collections.create}
        </button>
      </header>

      {state.collections.length === 0 ? (
        <EmptyState
          icon={FolderHeart}
          title={t.collections.emptyTitle}
          description={t.collections.emptyDesc}
          action={
            <button
              type="button"
              onClick={openNew}
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#111B2E] px-5 text-sm font-medium text-[#FAF7F2] dark:bg-[#C6A979] dark:text-[#0B111C]"
            >
              <Plus className="h-4 w-4" />
              {t.collections.create}
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {state.collections.map((col) => {
            const previews = col.bookIds
              .map((id) => state.books.find((b) => b.id === id))
              .filter((b): b is Book => !!b)
              .slice(0, 3);
            return (
              <div
                key={col.id}
                onClick={() => setSelectedId(col.id)}
                className="flex cursor-pointer flex-col justify-between rounded-2xl border border-[#111B2E]/10 bg-[#FDFBF8] p-5 transition-colors hover:border-[#C6A979]/55 dark:border-[#F4EFE7]/10 dark:bg-[#121B2B]"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="font-display text-lg font-semibold">{col.name}</h2>
                    <span className="shrink-0 text-xs tabular-nums text-[#111B2E]/55 dark:text-[#F4EFE7]/55">
                      {col.bookIds.length}
                    </span>
                  </div>
                  {col.description && (
                    <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#111B2E]/65 dark:text-[#F4EFE7]/65">
                      {col.description}
                    </p>
                  )}
                </div>

                <div className="mt-5 flex items-center gap-2">
                  {previews.length === 0 ? (
                    <span className="text-xs italic text-[#111B2E]/45 dark:text-[#F4EFE7]/45">
                      {t.collections.noBooks}
                    </span>
                  ) : (
                    previews.map((b) => (
                      <BookCover
                        key={b.id}
                        title={b.title}
                        author={b.author}
                        coverUrl={b.coverUrl}
                        palette={b.coverPalette}
                        size="sm"
                        className="w-14"
                      />
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? t.collections.edit : t.collections.create}
        maxWidth="sm"
      >
        <form onSubmit={handleSave} className="space-y-4">
          {error && <p className="text-xs text-[#8F2D2D]">{error}</p>}
          <div>
            <label className="mb-1.5 block text-xs font-medium">{t.collections.name}</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t.collections.namePlaceholder}
              className={inputCls}
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium">
              {t.collections.description} ({t.common.optional})
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={t.collections.descriptionPlaceholder}
              className="w-full rounded-lg border border-[#111B2E]/15 bg-white px-3 py-2 text-sm dark:border-[#F4EFE7]/15 dark:bg-[#0B111C]"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="h-10 rounded-lg border border-[#111B2E]/15 px-4 text-sm font-medium"
            >
              {t.common.cancel}
            </button>
            <button
              type="submit"
              className="h-10 rounded-lg bg-[#111B2E] px-5 text-sm font-medium text-[#FAF7F2] dark:bg-[#C6A979] dark:text-[#0B111C]"
            >
              {t.common.save}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
