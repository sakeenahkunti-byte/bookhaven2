import React from 'react';
import {X} from 'lucide-react';
import {useBookhaven} from '../../context/BookhavenContext';

export const Toast: React.FC = () => {
  const {toast, dismissToast} = useBookhaven();
  if (!toast) return null;

  return (
    <div
      className="fixed bottom-20 left-1/2 z-50 w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 lg:bottom-6 lg:left-auto lg:right-6 lg:translate-x-0"
      role="status"
      aria-live="polite"
    >
      <div
        className={`flex items-center justify-between gap-3 rounded-xl px-4 py-3 text-sm font-medium shadow-lg transition-all ${
          toast.tone === 'error'
            ? 'bg-[#8F2D2D] text-white'
            : 'bg-[#111B2E] text-[#FAF7F2] dark:bg-[#F4EFE7] dark:text-[#111B2E]'
        }`}
      >
        <span>{toast.message}</span>
        <button
          type="button"
          onClick={dismissToast}
          aria-label="Dismiss"
          className="shrink-0 opacity-75 hover:opacity-100"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};
