import React, {useEffect, useRef, useState} from 'react';
import {RotateCcw} from 'lucide-react';
import {BookhavenLogo, BrandWordmark} from './BookhavenLogo';

export type SplashStatus = 'loading' | 'ready' | 'error';

interface SplashScreenProps {
  /** Current initialization & authentication resolution state */
  status: SplashStatus;
  /** Accessible label for screen readers during loading */
  loadingLabel?: string;
  /** Optional error copy when initialization fails */
  errorTitle?: string;
  errorDescription?: string;
  errorDetail?: string | null;
  retryLabel?: string;
  continueFreshLabel?: string;
  onRetry?: () => void;
  onContinueFresh?: () => void;
  /** Fired once the fade-out exit transition completes */
  onExited?: () => void;
}

/**
 * Approved final bookhaven. splash screen:
 * Midnight Navy backdrop with subtle organic tonal corner curves,
 * centered Warm Ivory abstract open-book symbol, exact lowercase Canela "bookhaven." wordmark,
 * and a delicate horizontal progress line.
 */
export const SplashScreen: React.FC<SplashScreenProps> = ({
  status,
  loadingLabel = 'Loading bookhaven.',
  errorTitle = 'Unable to open your library.',
  errorDescription = 'Something interrupted initialization on this device. Please try again.',
  errorDetail,
  retryLabel = 'Try Again',
  continueFreshLabel = 'Start Fresh',
  onRetry,
  onContinueFresh,
  onExited,
}) => {
  const [minSequenceDone, setMinSequenceDone] = useState(() => {
    if (typeof window === 'undefined') return true;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });
  const [exiting, setExiting] = useState(false);
  const onExitedRef = useRef(onExited);
  onExitedRef.current = onExited;

  // Brief entrance sequence so the logo, wordmark, and progress line settle gracefully
  useEffect(() => {
    if (minSequenceDone) return;
    const timer = window.setTimeout(() => setMinSequenceDone(true), 880);
    return () => window.clearTimeout(timer);
  }, [minSequenceDone]);

  // Trigger smooth fade-out only after BOTH initialization is ready AND entrance settled
  useEffect(() => {
    if (status !== 'ready' || !minSequenceDone) {
      setExiting(false);
      return;
    }

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      onExitedRef.current?.();
      return;
    }

    setExiting(true);
    const doneTimer = window.setTimeout(() => {
      onExitedRef.current?.();
    }, 380);
    return () => window.clearTimeout(doneTimer);
  }, [status, minSequenceDone]);

  return (
    <div
      role={status === 'error' ? 'alert' : 'status'}
      aria-live="polite"
      aria-label={status === 'error' ? errorTitle : loadingLabel}
      className={`animate-bh-splash-bg fixed inset-0 z-[100] flex min-h-dvh flex-col items-center justify-center overflow-hidden bg-[#050D1E] px-6 text-[#EAE1D4] transition-opacity duration-[380ms] ease-out ${
        exiting ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
    >
      {/* Subtle organic tonal corner curves matching the approved final direction */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute left-0 top-0 h-[44vh] w-[62vw] max-w-[540px] select-none"
        viewBox="0 0 500 500"
        preserveAspectRatio="xMinYMin slice"
        fill="none"
      >
        <path
          d="M0 0 H290 C245 92 162 178 0 218 Z"
          fill="#EAE1D4"
          fillOpacity="0.042"
        />
        <path
          d="M0 0 H405 C330 142 206 168 96 270 C54 310 26 362 0 405 Z"
          fill="#EAE1D4"
          fillOpacity="0.028"
        />
        <path
          d="M0 165 C98 118 205 110 260 0 H0 Z"
          fill="#9FB2D4"
          fillOpacity="0.032"
        />
      </svg>

      <svg
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 right-0 h-[44vh] w-[62vw] max-w-[540px] select-none"
        viewBox="0 0 500 500"
        preserveAspectRatio="xMaxYMax slice"
        fill="none"
      >
        <path
          d="M500 500 H210 C255 408 338 322 500 282 Z"
          fill="#EAE1D4"
          fillOpacity="0.042"
        />
        <path
          d="M500 500 H95 C170 358 294 332 404 230 C446 190 474 138 500 95 Z"
          fill="#EAE1D4"
          fillOpacity="0.028"
        />
        <path
          d="M500 335 C402 382 295 390 240 500 H500 Z"
          fill="#9FB2D4"
          fillOpacity="0.032"
        />
      </svg>

      <div className="relative flex flex-col items-center text-center">
        {/* Centered Warm Ivory abstract open-book symbol */}
        <div className="animate-bh-splash-symbol">
          <BookhavenLogo variant="symbol" size="xl" tone="light" />
        </div>

        {/* Exact lowercase Canela wordmark in Warm Ivory */}
        <div className="animate-bh-splash-wordmark mt-6">
          <BrandWordmark size="xl" weight="light" tone="light" />
        </div>

        {/* Delicate horizontal progress line OR graceful error/retry state */}
        {status === 'error' ? (
          <div className="animate-bh-fade-up mt-10 flex max-w-sm flex-col items-center space-y-4">
            <div className="space-y-1.5">
              <p className="font-display text-sm font-medium tracking-[-0.01em] text-[#EAE1D4]">
                {errorTitle}
              </p>
              <p className="text-xs leading-relaxed text-[#EAE1D4]/70">
                {errorDescription}
              </p>
              {errorDetail && (
                <p className="pt-0.5 text-[11px] text-[#EAE1D4]/50">
                  {errorDetail}
                </p>
              )}
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              {onRetry && (
                <button
                  type="button"
                  onClick={onRetry}
                  className="inline-flex h-10 items-center gap-2 rounded-full bg-[#EAE1D4] px-5 text-xs font-medium tracking-wide text-[#050D1E] transition-opacity hover:opacity-90"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>{retryLabel}</span>
                </button>
              )}
              {onContinueFresh && (
                <button
                  type="button"
                  onClick={onContinueFresh}
                  className="inline-flex h-10 items-center rounded-full border border-[#EAE1D4]/25 px-5 text-xs font-medium text-[#EAE1D4] transition-colors hover:bg-[#EAE1D4]/10"
                >
                  {continueFreshLabel}
                </button>
              )}
            </div>
          </div>
        ) : (
          <div
            aria-hidden="true"
            className="animate-bh-splash-line-in mt-10 h-[2px] w-40 overflow-hidden rounded-full bg-[#EAE1D4]/18 sm:w-44"
          >
            <div className="animate-bh-splash-bar h-full w-1/2 rounded-full bg-[#EAE1D4]" />
          </div>
        )}
      </div>
    </div>
  );
};
