import React, {useEffect, useRef, useState} from 'react';
import {
  Bell,
  Database,
  ImagePlus,
  LogOut,
  Moon,
  RotateCcw,
  Sun,
  Trash2,
} from 'lucide-react';
import {DeletedItem, Language} from '../../types';
import {useBookhaven} from '../../context/BookhavenContext';
import {GENRE_SUGGESTIONS} from '../../i18n/translations';
import {compressImageFile} from '../../lib/imageUtils';
import {daysRemainingForRecovery, formatReadableDate} from '../../lib/dates';
import {estimateStorageKB} from '../../lib/storage';
import {
  getNotificationPermission,
  PermissionState,
  requestReminderPermission,
} from '../../hooks/useReminders';
import {PWAInstallButton} from '../ui/PWAInstallButton';
import {ConfirmDialog} from '../ui/ConfirmDialog';

export const SettingsView: React.FC = () => {
  const {
    state,
    t,
    updateProfile,
    updateSettings,
    loadDemoLibrary,
    clearToEmptyLibrary,
    restoreDeletedItem,
    permanentlyDeleteItem,
    signOutLocal,
    notify,
  } = useBookhaven();

  const fileInputRef = useRef<HTMLInputElement>(null);

  const [displayName, setDisplayName] = useState(state.profile.displayName);
  const [bio, setBio] = useState(state.profile.bio);
  const [favoriteQuote, setFavoriteQuote] = useState(state.profile.favoriteQuote);
  const [favoriteGenres, setFavoriteGenres] = useState<string[]>(state.profile.favoriteGenres);
  const [avatarUrl, setAvatarUrl] = useState(state.profile.avatarUrl);

  const [notifPerm, setNotifPerm] = useState<PermissionState>(() => getNotificationPermission());
  const [storageKB, setStorageKB] = useState<number>(() => estimateStorageKB());
  const [confirmLoadDemo, setConfirmLoadDemo] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const [permanentDeleteTarget, setPermanentDeleteTarget] = useState<DeletedItem | null>(null);

  useEffect(() => {
    setDisplayName(state.profile.displayName);
    setBio(state.profile.bio);
    setFavoriteQuote(state.profile.favoriteQuote);
    setFavoriteGenres(state.profile.favoriteGenres);
    setAvatarUrl(state.profile.avatarUrl);
    setStorageKB(estimateStorageKB());
  }, [state]);

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageFile(file, 256, 256, 0.82);
      setAvatarUrl(compressed);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Upload failed', 'error');
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const toggleGenre = (g: string) => {
    setFavoriteGenres((prev) =>
      prev.includes(g) ? prev.filter((item) => item !== g) : [...prev, g]
    );
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      displayName: displayName.trim() || 'Reader',
      bio: bio.trim(),
      favoriteQuote: favoriteQuote.trim(),
      favoriteGenres,
      avatarUrl,
    });
  };

  const handleToggleReminders = async (enabled: boolean) => {
    if (!enabled) {
      updateSettings({reminders: {...state.settings.reminders, enabled: false}});
      return;
    }
    const perm = await requestReminderPermission();
    setNotifPerm(perm);
    if (perm === 'granted') {
      updateSettings({reminders: {...state.settings.reminders, enabled: true}});
    } else {
      updateSettings({reminders: {...state.settings.reminders, enabled: false}});
    }
  };

  const toggleReminderDay = (day: number) => {
    const current = state.settings.reminders.days;
    const next = current.includes(day)
      ? current.filter((d) => d !== day)
      : [...current, day].sort();
    updateSettings({reminders: {...state.settings.reminders, days: next}});
  };

  const inputCls =
    'h-10 w-full rounded-lg border border-[#111B2E]/15 bg-white px-3 text-sm focus:border-[#C6A979] focus:outline-none dark:border-[#F4EFE7]/15 dark:bg-[#0B111C]';
  const sectionCls =
    'rounded-2xl border border-[#111B2E]/10 bg-[#FDFBF8] p-6 dark:border-[#F4EFE7]/10 dark:bg-[#121B2B] space-y-5';

  const reminderStatusText =
    notifPerm === 'unsupported'
      ? t.settings.reminderStatusUnsupported
      : notifPerm === 'denied'
      ? t.settings.reminderStatusDenied
      : state.settings.reminders.enabled && notifPerm === 'granted'
      ? t.settings.reminderStatusActive
      : t.settings.reminderStatusOff;

  return (
    <div className="max-w-3xl space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <h1 className="font-display text-3xl font-semibold tracking-tight">{t.settings.title}</h1>
        <PWAInstallButton />
      </header>

      {/* Reader Profile */}
      <section className={sectionCls}>
        <h2 className="font-display text-lg font-semibold">{t.settings.profile}</h2>
        <form onSubmit={handleSaveProfile} className="space-y-4">
          <div className="flex flex-wrap items-center gap-4">
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt={displayName}
                referrerPolicy="no-referrer"
                className="h-16 w-16 rounded-full object-cover"
              />
            ) : (
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#111B2E] font-display text-xl font-semibold text-[#FAF7F2] dark:bg-[#C6A979] dark:text-[#0B111C]">
                {(displayName || 'R').slice(0, 1).toUpperCase()}
              </div>
            )}
            <div className="flex flex-wrap gap-2">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleAvatarUpload}
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#111B2E]/15 px-3 text-xs font-medium hover:bg-[#111B2E]/5 dark:border-[#F4EFE7]/15"
              >
                <ImagePlus className="h-3.5 w-3.5" />
                {t.settings.uploadPhoto}
              </button>
              {avatarUrl && (
                <button
                  type="button"
                  onClick={() => setAvatarUrl('')}
                  className="h-9 rounded-lg px-3 text-xs font-medium text-[#111B2E]/60 hover:text-[#8F2D2D] dark:text-[#F4EFE7]/60"
                >
                  {t.settings.removePhoto}
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#111B2E]/75 dark:text-[#F4EFE7]/75">
                {t.settings.displayName}
              </label>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className={inputCls}
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#111B2E]/75 dark:text-[#F4EFE7]/75">
                {t.settings.favoriteQuote}
              </label>
              <input
                type="text"
                value={favoriteQuote}
                onChange={(e) => setFavoriteQuote(e.target.value)}
                className={inputCls}
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#111B2E]/75 dark:text-[#F4EFE7]/75">
              {t.settings.bio}
            </label>
            <textarea
              rows={2}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="w-full rounded-lg border border-[#111B2E]/15 bg-white px-3 py-2 text-sm focus:border-[#C6A979] focus:outline-none dark:border-[#F4EFE7]/15 dark:bg-[#0B111C]"
            />
          </div>

          <div>
            <p className="mb-2 text-xs font-medium text-[#111B2E]/75 dark:text-[#F4EFE7]/75">
              {t.settings.favoriteGenres}
            </p>
            <div className="flex flex-wrap gap-2">
              {GENRE_SUGGESTIONS.slice(0, 9).map((g) => {
                const active = favoriteGenres.includes(g);
                return (
                  <button
                    key={g}
                    type="button"
                    onClick={() => toggleGenre(g)}
                    className={`h-8 rounded-lg border px-3 text-xs font-medium transition-colors ${
                      active
                        ? 'border-[#111B2E] bg-[#111B2E] text-[#FAF7F2] dark:border-[#C6A979] dark:bg-[#C6A979] dark:text-[#0B111C]'
                        : 'border-[#111B2E]/15 text-[#111B2E]/75 hover:bg-[#111B2E]/5 dark:border-[#F4EFE7]/15 dark:text-[#F4EFE7]/75'
                    }`}
                  >
                    {g}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-1">
            <button
              type="submit"
              className="h-10 rounded-lg bg-[#111B2E] px-5 text-sm font-medium text-[#FAF7F2] dark:bg-[#C6A979] dark:text-[#0B111C]"
            >
              {t.settings.saveProfile}
            </button>
          </div>
        </form>
      </section>

      {/* Preferences: Language & Theme */}
      <section className={sectionCls}>
        <h2 className="font-display text-lg font-semibold">{t.settings.preferences}</h2>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <p className="mb-2 text-xs font-medium text-[#111B2E]/75 dark:text-[#F4EFE7]/75">
              {t.settings.language}
            </p>
            <div className="inline-flex w-full rounded-lg bg-[#111B2E]/6 p-1 dark:bg-[#F4EFE7]/8">
              {([
                {code: 'en', label: 'English'},
                {code: 'id', label: 'Bahasa Indonesia'},
              ] as {code: Language; label: string}[]).map((opt) => (
                <button
                  key={opt.code}
                  type="button"
                  onClick={() => updateSettings({language: opt.code})}
                  className={`flex-1 rounded-md py-2 text-xs font-medium transition-colors ${
                    state.settings.language === opt.code
                      ? 'bg-white text-[#111B2E] shadow-sm dark:bg-[#C6A979] dark:text-[#0B111C]'
                      : 'text-[#111B2E]/65 dark:text-[#F4EFE7]/65'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="mb-2 text-xs font-medium text-[#111B2E]/75 dark:text-[#F4EFE7]/75">
              {t.settings.appearance}
            </p>
            <div className="inline-flex w-full rounded-lg bg-[#111B2E]/6 p-1 dark:bg-[#F4EFE7]/8">
              <button
                type="button"
                onClick={() => updateSettings({theme: 'light'})}
                className={`flex flex-1 items-center justify-center gap-1.5 rounded-md py-2 text-xs font-medium transition-colors ${
                  state.settings.theme === 'light'
                    ? 'bg-white text-[#111B2E] shadow-sm'
                    : 'text-[#F4EFE7]/65'
                }`}
              >
                <Sun className="h-3.5 w-3.5" />
                {t.settings.lightMode}
              </button>
              <button
                type="button"
                onClick={() => updateSettings({theme: 'dark'})}
                className={`flex flex-1 items-center justify-center gap-1.5 rounded-md py-2 text-xs font-medium transition-colors ${
                  state.settings.theme === 'dark'
                    ? 'bg-[#C6A979] text-[#0B111C] shadow-sm'
                    : 'text-[#111B2E]/65'
                }`}
              >
                <Moon className="h-3.5 w-3.5" />
                {t.settings.darkMode}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Optional Reading Goals */}
      <section className={sectionCls}>
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-semibold">{t.settings.goalsTitle}</h2>
            <p className="mt-0.5 text-xs text-[#111B2E]/60 dark:text-[#F4EFE7]/60">
              {t.settings.goalsDesc}
            </p>
          </div>
          <input
            type="checkbox"
            checked={state.settings.goals.enabled}
            onChange={(e) =>
              updateSettings({goals: {...state.settings.goals, enabled: e.target.checked}})
            }
            aria-label={t.settings.enableGoals}
            className="mt-1 h-5 w-5 accent-[#C6A979]"
          />
        </div>

        {state.settings.goals.enabled && (
          <div className="grid grid-cols-1 gap-4 pt-1 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium">
                {t.settings.yearlyBooksTarget}
              </label>
              <input
                type="number"
                min={1}
                value={state.settings.goals.yearlyBooksTarget ?? ''}
                onChange={(e) =>
                  updateSettings({
                    goals: {
                      ...state.settings.goals,
                      yearlyBooksTarget: e.target.value ? Number(e.target.value) : null,
                    },
                  })
                }
                className={`${inputCls} tabular-nums`}
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium">
                {t.settings.dailyPagesTarget}
              </label>
              <input
                type="number"
                min={1}
                value={state.settings.goals.dailyPagesTarget ?? ''}
                onChange={(e) =>
                  updateSettings({
                    goals: {
                      ...state.settings.goals,
                      dailyPagesTarget: e.target.value ? Number(e.target.value) : null,
                    },
                  })
                }
                className={`${inputCls} tabular-nums`}
              />
            </div>
          </div>
        )}
      </section>

      {/* Reading Reminders */}
      <section className={sectionCls}>
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="flex items-center gap-2 font-display text-lg font-semibold">
              <Bell className="h-4 w-4 text-[#C6A979]" />
              {t.settings.remindersTitle}
            </h2>
            <p className="mt-0.5 text-xs text-[#111B2E]/60 dark:text-[#F4EFE7]/60">
              {t.settings.remindersDesc}
            </p>
          </div>
          <input
            type="checkbox"
            checked={state.settings.reminders.enabled && notifPerm === 'granted'}
            disabled={notifPerm === 'unsupported'}
            onChange={(e) => void handleToggleReminders(e.target.checked)}
            aria-label={t.settings.enableReminders}
            className="mt-1 h-5 w-5 accent-[#C6A979]"
          />
        </div>

        <p className="text-xs font-medium text-[#8E7142] dark:text-[#DFC9A1]">
          {reminderStatusText}
        </p>

        <div className="flex flex-wrap items-center gap-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium">
              {t.settings.reminderTime}
            </label>
            <input
              type="time"
              value={state.settings.reminders.time}
              onChange={(e) =>
                updateSettings({
                  reminders: {...state.settings.reminders, time: e.target.value},
                })
              }
              className="h-10 rounded-lg border border-[#111B2E]/15 bg-white px-3 text-sm tabular-nums dark:border-[#F4EFE7]/15 dark:bg-[#0B111C]"
            />
          </div>
          <div className="flex-1">
            <p className="mb-1.5 text-xs font-medium">{t.common.all}</p>
            <div className="flex flex-wrap gap-1.5">
              {t.daysShort.map((label, idx) => {
                const active = state.settings.reminders.days.includes(idx);
                return (
                  <button
                    key={label}
                    type="button"
                    onClick={() => toggleReminderDay(idx)}
                    className={`h-9 min-w-[42px] rounded-lg border px-2 text-xs font-medium transition-colors ${
                      active
                        ? 'border-[#111B2E] bg-[#111B2E] text-[#FAF7F2] dark:border-[#C6A979] dark:bg-[#C6A979] dark:text-[#0B111C]'
                        : 'border-[#111B2E]/15 text-[#111B2E]/65 dark:border-[#F4EFE7]/15 dark:text-[#F4EFE7]/65'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Storage & Sync Status */}
      <section className={sectionCls}>
        <h2 className="flex items-center gap-2 font-display text-lg font-semibold">
          <Database className="h-4 w-4 text-[#C6A979]" />
          {t.settings.storageTitle}
        </h2>
        <div className="space-y-2 text-sm">
          <p className="font-medium">
            {state.mode === 'demo' ? t.settings.storageModeDemo : t.settings.storageModeLocal}
          </p>
          <p className="text-xs leading-relaxed text-[#111B2E]/65 dark:text-[#F4EFE7]/65">
            {t.settings.storageHonestNote}
          </p>
          <p className="text-xs tabular-nums text-[#111B2E]/55 dark:text-[#F4EFE7]/55">
            {t.settings.storageUsed}: <strong>{storageKB} KB</strong>
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5 pt-1">
          <button
            type="button"
            onClick={() => setConfirmLoadDemo(true)}
            className="h-10 rounded-lg border border-[#111B2E]/15 px-4 text-xs font-medium hover:bg-[#111B2E]/5 dark:border-[#F4EFE7]/15"
          >
            {t.settings.resetDemo}
          </button>
          <button
            type="button"
            onClick={() => setConfirmClear(true)}
            className="h-10 rounded-lg border border-[#8F2D2D]/30 px-4 text-xs font-medium text-[#8F2D2D] hover:bg-[#8F2D2D]/8 dark:text-[#F3B0B0]"
          >
            {t.settings.startFresh}
          </button>
        </div>
      </section>

      {/* Account Session */}
      <section className={sectionCls}>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-lg font-semibold">{t.auth.signOut}</h2>
            <p className="mt-0.5 text-xs text-[#6F6358] dark:text-[#A59789]">
              {t.auth.signOutDesc}
            </p>
            {state.session.email && (
              <p className="mt-1 text-xs font-medium text-[#8E7142] dark:text-[#DFC9A1]">
                {state.session.email}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={signOutLocal}
            className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-full border border-[#111B2E]/18 px-5 text-xs font-medium text-[#111B2E] transition-colors hover:bg-[#111B2E]/[0.05] dark:border-[#F4EFE7]/20 dark:text-[#F4EFE7] dark:hover:bg-[#F4EFE7]/[0.06]"
          >
            <LogOut className="h-3.5 w-3.5" />
            {t.auth.signOut}
          </button>
        </div>
      </section>

      {/* Recently Deleted (30-day recovery) */}
      <section className={sectionCls}>
        <div>
          <h2 className="font-display text-lg font-semibold">{t.settings.deletedTitle}</h2>
          <p className="mt-0.5 text-xs text-[#111B2E]/60 dark:text-[#F4EFE7]/60">
            {t.settings.deletedDesc}
          </p>
        </div>

        {state.recentlyDeleted.length === 0 ? (
          <p className="text-sm text-[#111B2E]/55 dark:text-[#F4EFE7]/55">
            {t.settings.deletedEmpty}
          </p>
        ) : (
          <div className="divide-y divide-[#111B2E]/10 dark:divide-[#F4EFE7]/10">
            {state.recentlyDeleted.map((item) => (
              <div
                key={item.id}
                className="flex flex-col gap-3 py-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{item.label}</p>
                  <p className="text-xs text-[#111B2E]/55 dark:text-[#F4EFE7]/55">
                    {t.entityLabels[item.entityType]}
                    <span aria-hidden="true" className="mx-1.5 opacity-50">
                      ·
                    </span>
                    {formatReadableDate(item.deletedAt.slice(0, 10), state.settings.language)}
                    <span aria-hidden="true" className="mx-1.5 opacity-50">
                      ·
                    </span>
                    <span className="tabular-nums">
                      {daysRemainingForRecovery(item.deletedAt)} {t.settings.daysLeft}
                    </span>
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => restoreDeletedItem(item.id)}
                    className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#111B2E]/15 px-3 text-xs font-medium hover:bg-[#111B2E]/5 dark:border-[#F4EFE7]/15"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    {t.common.restore}
                  </button>
                  <button
                    type="button"
                    onClick={() => setPermanentDeleteTarget(item)}
                    aria-label={t.settings.permanentDelete}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#8F2D2D]/25 text-[#8F2D2D] hover:bg-[#8F2D2D]/10 dark:text-[#F3B0B0]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <footer className="pt-2 pb-4 text-center">
        <p className="text-[11px] tracking-[0.04em] text-[#111B2E]/45 dark:text-[#F4EFE7]/40">
          inspired by : annafi.
        </p>
      </footer>

      <ConfirmDialog
        open={confirmLoadDemo}
        onClose={() => setConfirmLoadDemo(false)}
        onConfirm={loadDemoLibrary}
        title={t.settings.resetDemoConfirmTitle}
        description={t.settings.resetDemoConfirmDesc}
        confirmLabel={t.common.confirm}
        cancelLabel={t.common.cancel}
      />

      <ConfirmDialog
        open={confirmClear}
        onClose={() => setConfirmClear(false)}
        onConfirm={clearToEmptyLibrary}
        title={t.settings.startFreshConfirmTitle}
        description={t.settings.startFreshConfirmDesc}
        confirmLabel={t.common.confirm}
        cancelLabel={t.common.cancel}
        destructive
      />

      <ConfirmDialog
        open={!!permanentDeleteTarget}
        onClose={() => setPermanentDeleteTarget(null)}
        onConfirm={() => {
          if (permanentDeleteTarget) permanentlyDeleteItem(permanentDeleteTarget.id);
        }}
        title={t.settings.permanentDeleteTitle}
        description={t.settings.permanentDeleteDesc}
        confirmLabel={t.settings.permanentDelete}
        cancelLabel={t.common.cancel}
        destructive
      />
    </div>
  );
};
