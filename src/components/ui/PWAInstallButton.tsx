import React, {useState} from 'react';
import {Download} from 'lucide-react';
import {usePWAInstall} from '../../hooks/usePWAInstall';
import {useBookhaven} from '../../context/BookhavenContext';
import {Modal} from './Modal';

export const PWAInstallButton: React.FC<{className?: string}> = ({className = ''}) => {
  const {isInstallable, isInstalled, isIOS, install} = usePWAInstall();
  const {t} = useBookhaven();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) return null;

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className={`inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[#111B2E] px-4 text-sm font-medium text-[#FAF7F2] transition-colors hover:bg-[#182640] dark:bg-[#C6A979] dark:text-[#0B111C] dark:hover:bg-[#DFC9A1] whitespace-nowrap shrink-0 ${className}`}
      >
        <Download className="h-4 w-4" />
        {t.settings.installApp}
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className={`inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-[#111B2E]/20 px-4 text-sm font-medium text-[#111B2E] transition-colors hover:bg-[#111B2E]/5 dark:border-[#F4EFE7]/20 dark:text-[#F4EFE7] dark:hover:bg-[#F4EFE7]/8 whitespace-nowrap shrink-0 ${className}`}
        >
          <Download className="h-4 w-4" />
          {t.settings.installIOS}
        </button>
        <Modal
          open={showIOSGuide}
          onClose={() => setShowIOSGuide(false)}
          title={t.settings.iosGuideTitle}
          maxWidth="sm"
        >
          <p className="text-sm leading-relaxed text-[#111B2E]/80 dark:text-[#F4EFE7]/80">
            {t.settings.iosGuideBody}
          </p>
          <button
            type="button"
            onClick={() => setShowIOSGuide(false)}
            className="mt-5 h-10 w-full rounded-lg bg-[#111B2E] text-sm font-medium text-[#FAF7F2] dark:bg-[#C6A979] dark:text-[#0B111C]"
          >
            {t.common.close}
          </button>
        </Modal>
      </>
    );
  }

  return null;
};
