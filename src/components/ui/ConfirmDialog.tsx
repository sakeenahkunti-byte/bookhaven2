import React from 'react';
import {Modal} from './Modal';

interface ConfirmDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description: string;
  confirmLabel: string;
  cancelLabel: string;
  destructive?: boolean;
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  open,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel,
  cancelLabel,
  destructive = false,
}) => {
  return (
    <Modal open={open} onClose={onClose} title={title} maxWidth="sm">
      <p className="text-sm leading-relaxed text-[#111B2E]/75 dark:text-[#F4EFE7]/75">
        {description}
      </p>
      <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={onClose}
          className="h-10 rounded-lg border border-[#111B2E]/15 px-4 text-sm font-medium text-[#111B2E] transition-colors hover:bg-[#111B2E]/5 dark:border-[#F4EFE7]/20 dark:text-[#F4EFE7] dark:hover:bg-[#F4EFE7]/8"
        >
          {cancelLabel}
        </button>
        <button
          type="button"
          onClick={() => {
            onConfirm();
            onClose();
          }}
          className={`h-10 rounded-lg px-4 text-sm font-medium text-white transition-colors ${
            destructive
              ? 'bg-[#8F2D2D] hover:bg-[#732323]'
              : 'bg-[#111B2E] hover:bg-[#182640] dark:bg-[#C6A979] dark:text-[#0B111C] dark:hover:bg-[#C6A979]'
          }`}
        >
          {confirmLabel}
        </button>
      </div>
    </Modal>
  );
};
