import React, {useState} from 'react';
import {Edit3, ExternalLink, Headphones, Heart, Plus, Trash2} from 'lucide-react';
import {Playlist} from '../../types';
import {useBookhaven} from '../../context/BookhavenContext';
import {MOOD_SUGGESTIONS} from '../../i18n/translations';
import {Modal} from '../ui/Modal';
import {ConfirmDialog} from '../ui/ConfirmDialog';
import {EmptyState} from '../ui/EmptyState';

function normalizeExternalUrl(url: string): string {
  const trimmed = url.trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

export const ListeningRoomView: React.FC = () => {
  const {state, t, addPlaylist, updatePlaylist, togglePlaylistFavorite, deletePlaylist} =
    useBookhaven();

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Playlist | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Playlist | null>(null);

  const [name, setName] = useState('');
  const [mood, setMood] = useState('');
  const [description, setDescription] = useState('');
  const [spotifyUrl, setSpotifyUrl] = useState('');
  const [youtubeUrl, setYoutubeUrl] = useState('');
  const [isFavorite, setIsFavorite] = useState(false);
  const [error, setError] = useState('');

  const openNew = () => {
    setEditing(null);
    setName('');
    setMood('');
    setDescription('');
    setSpotifyUrl('');
    setYoutubeUrl('');
    setIsFavorite(false);
    setError('');
    setModalOpen(true);
  };

  const openEdit = (pl: Playlist) => {
    setEditing(pl);
    setName(pl.name);
    setMood(pl.mood);
    setDescription(pl.description);
    setSpotifyUrl(pl.spotifyUrl);
    setYoutubeUrl(pl.youtubeUrl);
    setIsFavorite(pl.isFavorite);
    setError('');
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError(t.listening.nameRequired);
      return;
    }
    const cleanSpotify = normalizeExternalUrl(spotifyUrl);
    const cleanYoutube = normalizeExternalUrl(youtubeUrl);
    if (!cleanSpotify && !cleanYoutube) {
      setError(t.listening.urlRequired);
      return;
    }
    const payload = {
      name: name.trim(),
      mood: mood.trim(),
      description: description.trim(),
      spotifyUrl: cleanSpotify,
      youtubeUrl: cleanYoutube,
      isFavorite,
    };
    if (editing) {
      updatePlaylist(editing.id, payload);
    } else {
      addPlaylist(payload);
    }
    setModalOpen(false);
  };

  const inputCls =
    'h-10 w-full rounded-lg border border-[#111B2E]/15 bg-white px-3 text-sm focus:border-[#C6A979] focus:outline-none dark:border-[#F4EFE7]/15 dark:bg-[#0B111C]';

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-semibold tracking-tight">
            {t.listening.title}
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-[#111B2E]/65 dark:text-[#F4EFE7]/65">
            {t.listening.subtitleNote}
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex h-10 shrink-0 items-center gap-2 rounded-lg bg-[#111B2E] px-4 text-xs font-medium text-[#FAF7F2] hover:bg-[#182640] dark:bg-[#C6A979] dark:text-[#0B111C]"
        >
          <Plus className="h-4 w-4" />
          {t.listening.addPlaylist}
        </button>
      </header>

      {state.playlists.length === 0 ? (
        <EmptyState
          icon={Headphones}
          title={t.listening.emptyTitle}
          description={t.listening.emptyDesc}
          action={
            <button
              type="button"
              onClick={openNew}
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#111B2E] px-5 text-sm font-medium text-[#FAF7F2] dark:bg-[#C6A979] dark:text-[#0B111C]"
            >
              <Plus className="h-4 w-4" />
              {t.listening.addPlaylist}
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {state.playlists.map((pl) => (
            <article
              key={pl.id}
              className="flex flex-col justify-between rounded-2xl border border-[#111B2E]/10 bg-[#FDFBF8] p-6 dark:border-[#F4EFE7]/10 dark:bg-[#121B2B]"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    {pl.mood && (
                      <p className="text-xs font-medium text-[#8E7142] dark:text-[#DFC9A1]">
                        {pl.mood}
                      </p>
                    )}
                    <h2 className="font-serif-editorial mt-1 text-xl font-semibold">
                      {pl.name}
                    </h2>
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={() => togglePlaylistFavorite(pl.id)}
                      aria-label={t.common.favorite}
                      className={`flex h-8 w-8 items-center justify-center rounded-lg ${
                        pl.isFavorite
                          ? 'text-[#C6A979]'
                          : 'text-[#111B2E]/50 hover:text-[#C6A979] dark:text-[#F4EFE7]/50'
                      }`}
                    >
                      <Heart className={`h-4 w-4 ${pl.isFavorite ? 'fill-current' : ''}`} />
                    </button>
                    <button
                      type="button"
                      onClick={() => openEdit(pl)}
                      aria-label={t.common.edit}
                      className="flex h-8 w-8 items-center justify-center rounded-lg text-[#111B2E]/55 hover:text-[#111B2E] dark:text-[#F4EFE7]/55"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(pl)}
                      aria-label={t.common.delete}
                      className="flex h-8 w-8 items-center justify-center rounded-lg text-[#111B2E]/55 hover:text-[#8F2D2D] dark:text-[#F4EFE7]/55"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
                {pl.description && (
                  <p className="mt-2.5 text-sm leading-relaxed text-[#111B2E]/70 dark:text-[#F4EFE7]/70">
                    {pl.description}
                  </p>
                )}
              </div>

              <div className="mt-5 flex flex-wrap gap-2.5 border-t border-[#111B2E]/8 pt-4 dark:border-[#F4EFE7]/8">
                {pl.spotifyUrl && (
                  <a
                    href={pl.spotifyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#223F35] px-3.5 text-xs font-medium text-[#FAF7F2] transition-colors hover:bg-[#2E5547]"
                  >
                    <span>{t.listening.openSpotify}</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
                {pl.youtubeUrl && (
                  <a
                    href={pl.youtubeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#111B2E]/15 px-3.5 text-xs font-medium text-[#111B2E] transition-colors hover:bg-[#111B2E]/5 dark:border-[#F4EFE7]/15 dark:text-[#F4EFE7] dark:hover:bg-[#F4EFE7]/8"
                  >
                    <span>{t.listening.openYoutube}</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? t.listening.editPlaylist : t.listening.addPlaylist}
        maxWidth="md"
      >
        <form onSubmit={handleSave} className="space-y-4">
          {error && (
            <div className="rounded-lg border border-[#8F2D2D]/30 bg-[#8F2D2D]/10 px-3.5 py-2.5 text-sm text-[#8F2D2D] dark:text-[#F3B0B0]">
              {error}
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-xs font-medium">{t.listening.name} *</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={inputCls}
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium">{t.listening.mood}</label>
            <input
              type="text"
              list="bookhaven-moods"
              value={mood}
              onChange={(e) => setMood(e.target.value)}
              className={inputCls}
            />
            <datalist id="bookhaven-moods">
              {MOOD_SUGGESTIONS[state.settings.language].map((m) => (
                <option key={m} value={m} />
              ))}
            </datalist>
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium">{t.listening.spotifyUrl}</label>
            <input
              type="url"
              value={spotifyUrl}
              onChange={(e) => setSpotifyUrl(e.target.value)}
              placeholder="https://open.spotify.com/playlist/..."
              className={inputCls}
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium">{t.listening.youtubeUrl}</label>
            <input
              type="url"
              value={youtubeUrl}
              onChange={(e) => setYoutubeUrl(e.target.value)}
              placeholder="https://www.youtube.com/playlist?list=..."
              className={inputCls}
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium">{t.listening.description}</label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-lg border border-[#111B2E]/15 bg-white px-3 py-2 text-sm dark:border-[#F4EFE7]/15 dark:bg-[#0B111C]"
            />
          </div>
          <label className="inline-flex cursor-pointer items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={isFavorite}
              onChange={(e) => setIsFavorite(e.target.checked)}
              className="h-4 w-4 accent-[#C6A979]"
            />
            {t.common.favorite}
          </label>
          <div className="flex justify-end gap-2 border-t border-[#111B2E]/10 pt-4 dark:border-[#F4EFE7]/10">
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
          if (deleteTarget) deletePlaylist(deleteTarget.id);
        }}
        title={t.listening.deleteTitle}
        description={t.listening.deleteDesc}
        confirmLabel={t.common.delete}
        cancelLabel={t.common.cancel}
        destructive
      />
    </div>
  );
};
