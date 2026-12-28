import React, {useEffect, useMemo, useState} from 'react';
import {Edit3, NotebookPen, Plus, RefreshCw, Search, Trash2} from 'lucide-react';
import {JournalEntry} from '../../types';
import {useBookhaven} from '../../context/BookhavenContext';
import {GUIDED_PROMPTS} from '../../i18n/translations';
import {formatReadableDate, getLocalDateString} from '../../lib/dates';
import {Modal} from '../ui/Modal';
import {ConfirmDialog} from '../ui/ConfirmDialog';
import {EmptyState} from '../ui/EmptyState';

interface JournalViewProps {
  initialComposeBookId?: string | null;
  onClearInitialCompose?: () => void;
}

export const JournalView: React.FC<JournalViewProps> = ({
  initialComposeBookId,
  onClearInitialCompose,
}) => {
  const {state, t, addJournalEntry, updateJournalEntry, deleteJournalEntry} = useBookhaven();
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<JournalEntry | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<JournalEntry | null>(null);

  const [mode, setMode] = useState<'free' | 'guided'>('free');
  const [promptIndex, setPromptIndex] = useState(0);
  const [title, setTitle] = useState('');
  const [date, setDate] = useState(getLocalDateString());
  const [bookId, setBookId] = useState<string>('');
  const [content, setContent] = useState('');
  const [error, setError] = useState('');

  const prompts = GUIDED_PROMPTS[state.settings.language];

  const openNew = (linkedBookId = '') => {
    setEditing(null);
    setMode('free');
    setPromptIndex(Math.floor(Math.random() * prompts.length));
    setTitle('');
    setDate(getLocalDateString());
    setBookId(linkedBookId);
    setContent('');
    setError('');
    setModalOpen(true);
  };

  useEffect(() => {
    if (initialComposeBookId !== undefined && initialComposeBookId !== null) {
      openNew(initialComposeBookId);
      onClearInitialCompose?.();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialComposeBookId]);

  const openEdit = (entry: JournalEntry) => {
    setEditing(entry);
    setMode(entry.mode);
    setTitle(entry.title);
    setDate(entry.date);
    setBookId(entry.bookId || '');
    setContent(entry.content);
    setError('');
    setModalOpen(true);
  };

  const entries = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...state.journal]
      .filter((entry) => {
        if (!q) return true;
        const book = entry.bookId ? state.books.find((b) => b.id === entry.bookId) : undefined;
        return (
          entry.title.toLowerCase().includes(q) ||
          entry.content.toLowerCase().includes(q) ||
          (book && book.title.toLowerCase().includes(q))
        );
      })
      .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt));
  }, [state.journal, state.books, search]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) {
      setError(t.journal.contentRequired);
      return;
    }
    const payload = {
      title: title.trim() || formatReadableDate(date, state.settings.language),
      content: content.trim(),
      date: date || getLocalDateString(),
      bookId: bookId || null,
      mode,
      promptUsed:
        mode === 'guided' ? editing?.promptUsed || prompts[promptIndex % prompts.length] : null,
    };
    if (editing) {
      updateJournalEntry(editing.id, payload);
    } else {
      addJournalEntry(payload);
    }
    setModalOpen(false);
  };

  const inputCls =
    'h-10 w-full rounded-lg border border-[#111B2E]/15 bg-white px-3 text-sm focus:border-[#C6A979] focus:outline-none dark:border-[#F4EFE7]/15 dark:bg-[#0B111C]';

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-semibold tracking-tight">{t.journal.title}</h1>
          <p className="mt-1 text-xs text-[#111B2E]/60 dark:text-[#F4EFE7]/60 tabular-nums">
            {state.journal.length}
          </p>
        </div>
        <button
          type="button"
          onClick={() => openNew()}
          className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#111B2E] px-4 text-xs font-medium text-[#FAF7F2] hover:bg-[#182640] dark:bg-[#C6A979] dark:text-[#0B111C]"
        >
          <Plus className="h-4 w-4" />
          {t.journal.newEntry}
        </button>
      </header>

      <div className="relative max-w-md">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#111B2E]/45 dark:text-[#F4EFE7]/45" />
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={t.journal.searchPlaceholder}
          className="h-10 w-full rounded-lg border border-[#111B2E]/15 bg-[#FDFBF8] pl-9 pr-3 text-sm focus:border-[#C6A979] focus:outline-none dark:border-[#F4EFE7]/15 dark:bg-[#121B2B]"
        />
      </div>

      {entries.length === 0 ? (
        <EmptyState
          icon={NotebookPen}
          title={search ? t.common.noResults : t.journal.emptyTitle}
          description={search ? '' : t.journal.emptyDesc}
          action={
            !search && (
              <button
                type="button"
                onClick={() => openNew()}
                className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#111B2E] px-5 text-sm font-medium text-[#FAF7F2] dark:bg-[#C6A979] dark:text-[#0B111C]"
              >
                <Plus className="h-4 w-4" />
                {t.journal.newEntry}
              </button>
            )
          }
        />
      ) : (
        <div className="max-w-3xl divide-y divide-[#111B2E]/10 dark:divide-[#F4EFE7]/10">
          {entries.map((entry) => {
            const linkedBook = entry.bookId
              ? state.books.find((b) => b.id === entry.bookId)
              : undefined;
            return (
              <article key={entry.id} className="py-6 first:pt-2">
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-xs text-[#8E7142] dark:text-[#DFC9A1]">
                      {formatReadableDate(entry.date, state.settings.language)}
                      {linkedBook && (
                        <>
                          <span aria-hidden="true" className="mx-2 opacity-50">
                            ·
                          </span>
                          <span className="italic">{linkedBook.title}</span>
                        </>
                      )}
                      {entry.mode === 'guided' && (
                        <>
                          <span aria-hidden="true" className="mx-2 opacity-50">
                            ·
                          </span>
                          <span>{t.journal.guidedPrompt}</span>
                        </>
                      )}
                    </p>
                    <h2 className="font-serif-editorial mt-1.5 text-xl font-semibold">
                      {entry.title}
                    </h2>
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEdit(entry)}
                      aria-label={t.common.edit}
                      className="flex h-9 w-9 items-center justify-center rounded-lg text-[#111B2E]/60 hover:bg-[#111B2E]/6 hover:text-[#111B2E] dark:text-[#F4EFE7]/60"
                    >
                      <Edit3 className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(entry)}
                      aria-label={t.common.delete}
                      className="flex h-9 w-9 items-center justify-center rounded-lg text-[#111B2E]/60 hover:bg-[#8F2D2D]/10 hover:text-[#8F2D2D] dark:text-[#F4EFE7]/60"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
                {entry.promptUsed && (
                  <p className="mt-2 text-xs italic text-[#111B2E]/55 dark:text-[#F4EFE7]/55">
                    “{entry.promptUsed}”
                  </p>
                )}
                <p className="mt-3 whitespace-pre-wrap text-[15px] leading-[1.75] text-[#111B2E]/82 dark:text-[#F4EFE7]/82">
                  {entry.content}
                </p>
              </article>
            );
          })}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? t.journal.editEntry : t.journal.newEntry}
        maxWidth="lg"
      >
        <form onSubmit={handleSave} className="space-y-4">
          {error && (
            <div className="rounded-lg border border-[#8F2D2D]/30 bg-[#8F2D2D]/10 px-3.5 py-2.5 text-sm text-[#8F2D2D] dark:text-[#F3B0B0]">
              {error}
            </div>
          )}

          {/* Free vs Guided toggle */}
          <div className="inline-flex rounded-lg bg-[#111B2E]/6 p-1 dark:bg-[#F4EFE7]/8">
            <button
              type="button"
              onClick={() => setMode('free')}
              className={`rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors ${
                mode === 'free'
                  ? 'bg-white text-[#111B2E] shadow-sm dark:bg-[#C6A979] dark:text-[#0B111C]'
                  : 'text-[#111B2E]/65 dark:text-[#F4EFE7]/65'
              }`}
            >
              {t.journal.freeWrite}
            </button>
            <button
              type="button"
              onClick={() => setMode('guided')}
              className={`rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors ${
                mode === 'guided'
                  ? 'bg-white text-[#111B2E] shadow-sm dark:bg-[#C6A979] dark:text-[#0B111C]'
                  : 'text-[#111B2E]/65 dark:text-[#F4EFE7]/65'
              }`}
            >
              {t.journal.guidedPrompt}
            </button>
          </div>

          {mode === 'guided' && (
            <div className="rounded-xl border border-[#C6A979]/30 bg-[#C6A979]/8 p-4">
              <p className="font-serif-editorial text-base italic leading-relaxed text-[#111B2E] dark:text-[#F4EFE7]">
                {editing?.promptUsed || prompts[promptIndex % prompts.length]}
              </p>
              {!editing && (
                <button
                  type="button"
                  onClick={() => setPromptIndex((i) => (i + 1) % prompts.length)}
                  className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-medium text-[#8E7142] hover:underline dark:text-[#DFC9A1]"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  {t.journal.shufflePrompt}
                </button>
              )}
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#111B2E]/75 dark:text-[#F4EFE7]/75">
              {t.journal.entryTitle}
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={t.journal.entryTitlePlaceholder}
              className={inputCls}
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#111B2E]/75 dark:text-[#F4EFE7]/75">
                {t.journal.entryDate}
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className={inputCls}
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#111B2E]/75 dark:text-[#F4EFE7]/75">
                {t.journal.linkedBook} ({t.common.optional})
              </label>
              <select
                value={bookId}
                onChange={(e) => setBookId(e.target.value)}
                className={inputCls}
              >
                <option value="">{t.journal.noBook}</option>
                {state.books.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.title}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#111B2E]/75 dark:text-[#F4EFE7]/75">
              {t.journal.content} <span className="text-[#C6A979]">*</span>
            </label>
            <textarea
              rows={7}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder={t.journal.contentPlaceholder}
              className="w-full rounded-xl border border-[#111B2E]/15 bg-white p-4 text-[15px] leading-relaxed focus:border-[#C6A979] focus:outline-none dark:border-[#F4EFE7]/15 dark:bg-[#0B111C]"
            />
          </div>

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
          if (deleteTarget) deleteJournalEntry(deleteTarget.id);
        }}
        title={t.journal.deleteTitle}
        description={t.journal.deleteDesc}
        confirmLabel={t.common.delete}
        cancelLabel={t.common.cancel}
        destructive
      />
    </div>
  );
};
