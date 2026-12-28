import React from 'react';
import {LucideIcon} from 'lucide-react';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: React.ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({icon: Icon, title, description, action}) => {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#111B2E]/15 bg-[#FDFBF8]/70 px-6 py-14 text-center dark:border-[#F4EFE7]/15 dark:bg-[#121B2B]/50">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[#111B2E]/6 text-[#111B2E]/70 dark:bg-[#F4EFE7]/8 dark:text-[#DFC9A1]">
        <Icon className="h-5 w-5" />
      </div>
      <h3 className="font-display text-lg font-semibold tracking-tight text-[#111B2E] dark:text-[#F4EFE7]">
        {title}
      </h3>
      <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-[#111B2E]/65 dark:text-[#F4EFE7]/65">
        {description}
      </p>
      {action && <div className="mt-5 flex flex-wrap items-center justify-center gap-3">{action}</div>}
    </div>
  );
};
