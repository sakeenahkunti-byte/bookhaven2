import React from 'react';
import {ArrowRight, Moon, Sun} from 'lucide-react';
import {useBookhaven} from '../../context/BookhavenContext';
import {WELCOME_EDITORIAL_IMAGE} from '../../data/demoData';
import {BookhavenLogo} from '../brand/BookhavenLogo';
import {EditorialHeading} from '../brand/BrandTypography';
import {PrimaryButton} from '../brand/PrimaryButton';
import {Language} from '../../types';

interface WelcomePageProps {
  onGetStarted: () => void;
  onLogin: () => void;
}

export const WelcomePage: React.FC<WelcomePageProps> = ({onGetStarted, onLogin}) => {
  const {state, t, toggleTheme, updateSettings} = useBookhaven();

  const toggleLanguage = () => {
    const next: Language = state.settings.language === 'en' ? 'id' : 'en';
    updateSettings({language: next});
  };

  return (
    <div className="min-h-dvh bg-[#FAF7F2] text-[#111B2E] transition-colors duration-300 dark:bg-[#0B111C] dark:text-[#F4EFE7]">
      {/* Minimal Top Bar */}
      <header className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5 sm:px-10 sm:py-7">
        <BookhavenLogo variant="full" size="md" />
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleLanguage}
            className="h-9 rounded-full px-3 text-xs font-medium tracking-wide text-[#6F6358] transition-colors hover:bg-[#111B2E]/[0.05] hover:text-[#111B2E] dark:text-[#A59789] dark:hover:bg-[#F4EFE7]/[0.06] dark:hover:text-[#F4EFE7]"
            aria-label="Switch language"
          >
            {state.settings.language === 'en' ? 'ID' : 'EN'}
          </button>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={
              state.settings.theme === 'dark' ? t.settings.lightMode : t.settings.darkMode
            }
            className="flex h-9 w-9 items-center justify-center rounded-full text-[#6F6358] transition-colors hover:bg-[#111B2E]/[0.05] hover:text-[#111B2E] dark:text-[#A59789] dark:hover:bg-[#F4EFE7]/[0.06] dark:hover:text-[#F4EFE7]"
          >
            {state.settings.theme === 'dark' ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>
        </div>
      </header>

      {/* Editorial Cover Composition */}
      <main className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-6 pb-14 pt-4 sm:px-10 lg:min-h-[calc(100dvh-96px)] lg:grid-cols-12 lg:gap-12 lg:pb-12 lg:pt-0">
        {/* Left: Expressive Typography */}
        <div className="animate-bh-fade-up flex flex-col justify-center space-y-7 lg:col-span-7 lg:pr-6">
          <div className="space-y-5">
            <p className="text-xs font-medium tracking-[0.08em] text-[#8E7142] dark:text-[#DFC9A1]">
              {t.welcome.readingCue}
            </p>
            <EditorialHeading as="h1" size="hero">
              {t.welcome.headline}
            </EditorialHeading>
            <p className="max-w-lg text-base leading-[1.7] text-[#6F6358] dark:text-[#B5AAA0] sm:text-lg">
              {t.welcome.supporting}
            </p>
          </div>

          <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center sm:gap-4">
            <PrimaryButton variant="primary" size="lg" onClick={onGetStarted}>
              <span>{t.welcome.getStarted}</span>
              <ArrowRight className="h-4 w-4" />
            </PrimaryButton>
            <PrimaryButton variant="secondary" size="lg" onClick={onLogin}>
              {t.welcome.haveAccount}
            </PrimaryButton>
          </div>

          {/* Subtle ornamental rule & edition mark */}
          <div className="flex items-center gap-4 pt-4">
            <span className="h-px w-12 bg-[#C6A979]/70" />
            <BookhavenLogo variant="symbol" size="sm" className="opacity-70" />
          </div>
        </div>

        {/* Right: High-Fashion Editorial Reading Still Life */}
        <div className="animate-bh-fade-in lg:col-span-5">
          <div className="relative mx-auto max-w-md lg:max-w-none">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-3 -right-3 hidden h-full w-full rounded-[28px] border border-[#C6A979]/40 sm:block"
            />
            <div className="relative aspect-[3/4] overflow-hidden rounded-[24px] bg-[#EFEAE1] shadow-[0_24px_60px_-24px_rgba(17,27,46,0.28)] dark:bg-[#141D2E] dark:shadow-[0_24px_60px_-20px_rgba(0,0,0,0.7)]">
              <img
                src={WELCOME_EDITORIAL_IMAGE}
                alt="Curated linen hardcover books with champagne silk ribbon"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover object-center transition-transform duration-700 ease-out hover:scale-[1.02]"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B111C]/18 via-transparent to-transparent"
              />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};
