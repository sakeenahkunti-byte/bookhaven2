import React from 'react';
import {ArrowLeft, Moon, Sun} from 'lucide-react';
import {useBookhaven} from '../../context/BookhavenContext';
import {AUTH_DESK_IMAGE} from '../../data/demoData';
import {BookhavenLogo} from '../brand/BookhavenLogo';

interface AuthLayoutProps {
  onBack: () => void;
  children: React.ReactNode;
}

export const AuthLayout: React.FC<AuthLayoutProps> = ({onBack, children}) => {
  const {state, t, toggleTheme} = useBookhaven();

  return (
    <div className="grid min-h-dvh bg-[#FAF7F2] text-[#111B2E] transition-colors duration-300 dark:bg-[#0B111C] dark:text-[#F4EFE7] lg:grid-cols-12">
      {/* Left: Editorial Form Column */}
      <div className="flex flex-col justify-between px-6 py-6 sm:px-10 lg:col-span-6 lg:px-16 lg:py-9 xl:col-span-5">
        <div className="flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex h-10 items-center gap-1.5 rounded-full px-2 text-xs font-medium text-[#6F6358] transition-colors hover:bg-[#111B2E]/[0.05] hover:text-[#111B2E] dark:text-[#A59789] dark:hover:bg-[#F4EFE7]/[0.06] dark:hover:text-[#F4EFE7]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>{t.auth.backToWelcome}</span>
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={
              state.settings.theme === 'dark' ? t.settings.lightMode : t.settings.darkMode
            }
            className="flex h-9 w-9 items-center justify-center rounded-full text-[#6F6358] hover:bg-[#111B2E]/[0.05] hover:text-[#111B2E] dark:text-[#A59789] dark:hover:bg-[#F4EFE7]/[0.06] dark:hover:text-[#F4EFE7]"
          >
            {state.settings.theme === 'dark' ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>
        </div>

        <div className="animate-bh-fade-up mx-auto my-10 w-full max-w-sm">
          <div className="mb-8">
            <BookhavenLogo variant="full" size="md" />
          </div>
          {children}
        </div>

        <div className="h-6" aria-hidden="true" />
      </div>

      {/* Right: Luxury Stationery Photography Panel */}
      <div className="relative hidden overflow-hidden bg-[#111B2E] lg:col-span-6 lg:block xl:col-span-7">
        <img
          src={AUTH_DESK_IMAGE}
          alt="Open cream reading journal and brass fountain pen"
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#0B111C]/72 via-[#0B111C]/18 to-transparent"
        />
        <div className="absolute bottom-12 left-12 right-12 max-w-lg text-[#FAF7F2]">
          <p className="font-serif-editorial text-2xl italic leading-relaxed xl:text-3xl">
            “A room without books is like a body without a soul.”
          </p>
          <p className="mt-3 text-xs tracking-[0.08em] text-[#DFC9A1]">Marcus Tullius Cicero</p>
        </div>
      </div>
    </div>
  );
};
