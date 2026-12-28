import React, {useEffect} from 'react';
import {X} from 'lucide-react';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl';
}

const MAX_WIDTHS = {
  sm: 'max-w-sm',
  md: 'max-w-lg',
  lg: 'max-w-2xl',
  xl: 'max-w-3xl',
};

export const Modal: React.FC<ModalProps> = ({
  open,
  onClose,
  title,
  children,
  maxWidth = 'lg',
}) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#0B111C]/55 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className={`flex max-h-[92dvh] w-full flex-col rounded-t-2xl border border-[#111B2E]/12 bg-[#FDFBF8] text-[#111B2E] shadow-2xl dark:border-[#F4EFE7]/12 dark:bg-[#121B2B] dark:text-[#F4EFE7] sm:rounded-2xl ${MAX_WIDTHS[maxWidth]}`}
      >
        <div className="flex shrink-0 items-center justify-between border-b border-[#111B2E]/10 px-5 py-4 dark:border-[#F4EFE7]/10 sm:px-6">
          <h2 className="font-display text-lg font-semibold tracking-tight">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-10 w-10 items-center justify-center rounded-lg text-[#111B2E]/65 transition-colors hover:bg-[#111B2E]/6 hover:text-[#111B2E] dark:text-[#F4EFE7]/70 dark:hover:bg-[#F4EFE7]/8 dark:hover:text-[#F4EFE7]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-5 py-5 pb-safe sm:px-6">{children}</div>
      </div>
    </div>
  );
};
