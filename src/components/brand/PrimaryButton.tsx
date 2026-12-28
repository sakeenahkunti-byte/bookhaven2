import React from 'react';

interface PrimaryButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'champagne' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
}

export const PrimaryButton: React.FC<PrimaryButtonProps> = ({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  className = '',
  children,
  ...props
}) => {
  const sizeCls =
    size === 'sm'
      ? 'h-9 px-3.5 text-xs'
      : size === 'lg'
      ? 'h-12 px-7 text-sm'
      : 'h-10 px-5 text-xs sm:text-sm';

  const variantCls =
    variant === 'primary'
      ? 'bg-[#111B2E] text-[#FAF7F2] hover:bg-[#182640] dark:bg-[#C6A979] dark:text-[#0B111C] dark:hover:bg-[#DFC9A1] shadow-[0_8px_22px_-12px_rgba(17,27,46,0.55)]'
      : variant === 'champagne'
      ? 'bg-[#C6A979] text-[#0B111C] hover:bg-[#DFC9A1] shadow-[0_8px_22px_-12px_rgba(198,169,121,0.55)]'
      : variant === 'secondary'
      ? 'border border-[#111B2E]/18 bg-transparent text-[#111B2E] hover:bg-[#111B2E]/[0.04] dark:border-[#F4EFE7]/20 dark:text-[#F4EFE7] dark:hover:bg-[#F4EFE7]/[0.06]'
      : 'text-[#6F6358] hover:text-[#111B2E] hover:bg-[#111B2E]/[0.04] dark:text-[#A59789] dark:hover:text-[#F4EFE7] dark:hover:bg-[#F4EFE7]/[0.06]';

  return (
    <button
      {...props}
      className={`inline-flex items-center justify-center gap-2 rounded-full font-medium tracking-[-0.01em] transition-all duration-200 ease-out active:scale-[0.985] disabled:opacity-50 disabled:pointer-events-none whitespace-nowrap shrink-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C6A979] ${sizeCls} ${variantCls} ${
        fullWidth ? 'w-full' : ''
      } ${className}`}
    >
      {children}
    </button>
  );
};
