import React, {useState} from 'react';
import {
  BarChart3,
  BookOpen,
  FolderHeart,
  Headphones,
  Heart,
  Home,
  Menu,
  Moon,
  NotebookPen,
  Plus,
  Quote,
  ScanBarcode,
  Settings,
  Sun,
  X,
} from 'lucide-react';
import {NavSection} from '../../types';
import {useBookhaven} from '../../context/BookhavenContext';
import {BookhavenLogo} from '../brand/BookhavenLogo';

interface AppShellProps {
  activeSection: NavSection;
  onNavigate: (section: NavSection) => void;
  onOpenAddBook: () => void;
  onOpenScanner: () => void;
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({
  activeSection,
  onNavigate,
  onOpenAddBook,
  onOpenScanner,
  children,
}) => {
  const {state, t, toggleTheme} = useBookhaven();
  const [moreOpen, setMoreOpen] = useState(false);

  const navItems: {id: NavSection; label: string; icon: React.ComponentType<{className?: string}>}[] = [
    {id: 'home', label: t.nav.home, icon: Home},
    {id: 'library', label: t.nav.library, icon: BookOpen},
    {id: 'favorites', label: t.nav.favorites, icon: Heart},
    {id: 'journal', label: t.nav.journal, icon: NotebookPen},
    {id: 'quotes', label: t.nav.quotes, icon: Quote},
    {id: 'statistics', label: t.nav.statistics, icon: BarChart3},
    {id: 'collections', label: t.nav.collections, icon: FolderHeart},
    {id: 'listening_room', label: t.nav.listeningRoom, icon: Headphones},
    {id: 'settings', label: t.nav.settings, icon: Settings},
  ];

  const mobilePrimary: {id: NavSection; label: string; icon: React.ComponentType<{className?: string}>}[] = [
    {id: 'home', label: t.nav.home, icon: Home},
    {id: 'library', label: t.nav.library, icon: BookOpen},
    {id: 'journal', label: t.nav.journal, icon: NotebookPen},
    {id: 'statistics', label: t.nav.statistics, icon: BarChart3},
  ];

  const mobileSecondary = navItems.filter(
    (item) => !mobilePrimary.some((p) => p.id === item.id)
  );

  const isSecondaryActive = mobileSecondary.some((item) => item.id === activeSection);

  const handleNav = (section: NavSection) => {
    onNavigate(section);
    setMoreOpen(false);
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  return (
    <div className="flex min-h-dvh bg-[#FAF7F2] text-[#111B2E] transition-colors duration-200 dark:bg-[#0B111C] dark:text-[#F4EFE7]">
      {/* Desktop Luxury Editorial Sidebar */}
      <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col justify-between border-r border-[#111B2E]/[0.08] bg-[#FDFBF8] px-4 py-6 dark:border-[#F4EFE7]/[0.08] dark:bg-[#0E1624] lg:flex">
        <div className="flex flex-col overflow-y-auto">
          <button
            type="button"
            onClick={() => handleNav('home')}
            className="mb-8 px-2 text-left transition-opacity hover:opacity-85"
          >
            <BookhavenLogo variant="full" size="md" />
          </button>

          {/* Primary Actions */}
          <div className="mb-6 flex gap-2 px-1">
            <button
              type="button"
              onClick={onOpenAddBook}
              className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-full bg-[#111B2E] px-3 text-xs font-medium text-[#FAF7F2] transition-all hover:bg-[#182640] dark:bg-[#C6A979] dark:text-[#0B111C] dark:hover:bg-[#DFC9A1] whitespace-nowrap"
            >
              <Plus className="h-3.5 w-3.5" />
              {t.nav.addBook}
            </button>
            <button
              type="button"
              onClick={onOpenScanner}
              aria-label={t.nav.scanIsbn}
              title={t.nav.scanIsbn}
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#111B2E]/14 text-[#111B2E] transition-colors hover:bg-[#111B2E]/[0.05] dark:border-[#F4EFE7]/16 dark:text-[#F4EFE7] dark:hover:bg-[#F4EFE7]/[0.06]"
            >
              <ScanBarcode className="h-4 w-4" />
            </button>
          </div>

          <nav className="space-y-1" aria-label="Main navigation">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  className={`flex h-10 w-full items-center gap-3 rounded-xl px-3 text-[13px] font-medium transition-all duration-150 whitespace-nowrap ${
                    active
                      ? 'bg-[#111B2E]/[0.07] text-[#111B2E] dark:bg-[#C6A979]/[0.16] dark:text-[#F4EFE7]'
                      : 'text-[#6F6358] hover:bg-[#111B2E]/[0.035] hover:text-[#111B2E] dark:text-[#A59789] dark:hover:bg-[#F4EFE7]/[0.05] dark:hover:text-[#F4EFE7]'
                  }`}
                >
                  <Icon
                    className={`h-[17px] w-[17px] shrink-0 ${
                      active ? 'text-[#B59460] dark:text-[#DFC9A1]' : 'opacity-80'
                    }`}
                  />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Footer controls */}
        <div className="mt-4 flex items-center justify-between border-t border-[#111B2E]/[0.08] px-1 pt-4 dark:border-[#F4EFE7]/[0.08]">
          <button
            type="button"
            onClick={() => handleNav('settings')}
            className="flex min-w-0 items-center gap-2.5 text-left"
          >
            {state.profile.avatarUrl ? (
              <img
                src={state.profile.avatarUrl}
                alt={state.profile.displayName}
                referrerPolicy="no-referrer"
                className="h-8 w-8 shrink-0 rounded-full object-cover ring-1 ring-[#C6A979]/35"
              />
            ) : (
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#111B2E] font-display text-xs font-semibold text-[#FAF7F2] dark:bg-[#C6A979] dark:text-[#0B111C]">
                {(state.profile.displayName || 'R').slice(0, 1).toUpperCase()}
              </div>
            )}
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-[#111B2E] dark:text-[#F4EFE7]">
                {state.profile.displayName}
              </p>
              <p className="truncate text-[11px] text-[#8C7E71]">
                {state.mode === 'demo' ? t.common.demoMode : t.common.localMode}
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={
              state.settings.theme === 'dark' ? t.settings.lightMode : t.settings.darkMode
            }
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[#6F6358] hover:bg-[#111B2E]/[0.05] hover:text-[#111B2E] dark:text-[#A59789] dark:hover:bg-[#F4EFE7]/[0.06] dark:hover:text-[#F4EFE7]"
          >
            {state.settings.theme === 'dark' ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Compact Mobile Top Header (54px) */}
        <header className="sticky top-0 z-30 flex h-[54px] items-center justify-between border-b border-[#111B2E]/[0.08] bg-[#FDFBF8]/92 px-4 backdrop-blur-md dark:border-[#F4EFE7]/[0.08] dark:bg-[#0E1624]/92 lg:hidden">
          <button
            type="button"
            onClick={() => handleNav('home')}
            className="flex items-center"
          >
            <BookhavenLogo variant="compact" />
          </button>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={onOpenScanner}
              aria-label={t.nav.scanIsbn}
              className="flex h-10 w-10 items-center justify-center rounded-full text-[#111B2E]/80 dark:text-[#F4EFE7]/80"
            >
              <ScanBarcode className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={
                state.settings.theme === 'dark' ? t.settings.lightMode : t.settings.darkMode
              }
              className="flex h-10 w-10 items-center justify-center rounded-full text-[#111B2E]/80 dark:text-[#F4EFE7]/80"
            >
              {state.settings.theme === 'dark' ? (
                <Sun className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </button>
            <button
              type="button"
              onClick={onOpenAddBook}
              aria-label={t.nav.addBook}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-[#111B2E] text-[#FAF7F2] dark:bg-[#C6A979] dark:text-[#0B111C]"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>
        </header>

        {/* Scrollable Content */}
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 pb-24 sm:px-6 md:px-8 lg:py-9 lg:pb-12">
          {children}
        </main>
      </div>

      {/* Compact Mobile Bottom Navigation (60px) */}
      <nav
        aria-label="Mobile navigation"
        className="fixed bottom-0 left-0 right-0 z-30 border-t border-[#111B2E]/[0.08] bg-[#FDFBF8]/95 pb-safe backdrop-blur-md dark:border-[#F4EFE7]/[0.08] dark:bg-[#0E1624]/95 lg:hidden"
      >
        <div className="grid h-[60px] grid-cols-5">
          {mobilePrimary.map((item) => {
            const Icon = item.icon;
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`flex flex-col items-center justify-center gap-1 text-[10px] font-medium transition-colors ${
                  active
                    ? 'text-[#111B2E] dark:text-[#DFC9A1]'
                    : 'text-[#8C7E71] dark:text-[#A59789]/75'
                }`}
              >
                <Icon className="h-[19px] w-[19px]" />
                <span className="max-w-[64px] truncate">{item.label}</span>
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => setMoreOpen(true)}
            className={`flex flex-col items-center justify-center gap-1 text-[10px] font-medium transition-colors ${
              isSecondaryActive || moreOpen
                ? 'text-[#111B2E] dark:text-[#DFC9A1]'
                : 'text-[#8C7E71] dark:text-[#A59789]/75'
            }`}
          >
            <Menu className="h-[19px] w-[19px]" />
            <span>{t.nav.more}</span>
          </button>
        </div>
      </nav>

      {/* Mobile Secondary Navigation Sheet */}
      {moreOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end bg-[#0B111C]/50 backdrop-blur-[2px] lg:hidden"
          onClick={() => setMoreOpen(false)}
        >
          <div
            className="w-full rounded-t-3xl border-t border-[#111B2E]/10 bg-[#FDFBF8] px-4 pb-6 pt-3 pb-safe shadow-2xl dark:border-[#F4EFE7]/10 dark:bg-[#121B2B]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-[#111B2E]/15 dark:bg-[#F4EFE7]/18" />
            <div className="mb-3 flex items-center justify-between px-2">
              <BookhavenLogo variant="compact" />
              <button
                type="button"
                onClick={() => setMoreOpen(false)}
                aria-label={t.common.close}
                className="flex h-9 w-9 items-center justify-center rounded-full text-[#6F6358] dark:text-[#A59789]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {mobileSecondary.map((item) => {
                const Icon = item.icon;
                const active = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNav(item.id)}
                    className={`flex h-12 items-center gap-3 rounded-2xl border px-3.5 text-sm font-medium transition-colors ${
                      active
                        ? 'border-[#111B2E] bg-[#111B2E] text-[#FAF7F2] dark:border-[#C6A979] dark:bg-[#C6A979] dark:text-[#0B111C]'
                        : 'border-[#111B2E]/10 text-[#111B2E] hover:bg-[#111B2E]/[0.04] dark:border-[#F4EFE7]/10 dark:text-[#F4EFE7]'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
