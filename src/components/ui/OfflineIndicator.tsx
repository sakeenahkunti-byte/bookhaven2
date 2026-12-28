import React from 'react';
import {WifiOff} from 'lucide-react';
import {useOnlineStatus} from '../../hooks/useOnlineStatus';
import {useBookhaven} from '../../context/BookhavenContext';

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();
  const {t} = useBookhaven();

  if (isOnline) return null;

  return (
    <div
      className="fixed bottom-20 left-4 z-40 inline-flex items-center gap-2 rounded-lg bg-[#8E7142] px-3 py-2 text-xs font-medium text-[#FAF6EE] shadow-md lg:bottom-4"
      role="status"
    >
      <WifiOff className="h-3.5 w-3.5" />
      <span>{t.offline}</span>
    </div>
  );
};
