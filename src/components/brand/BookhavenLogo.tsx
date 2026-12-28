import React from 'react';

interface BrandWordmarkProps {
  tone?: 'auto' | 'dark' | 'light';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  weight?: 'light' | 'regular';
  className?: string;
}

/**
 * Official bookhaven. wordmark set in Canela Light / Regular.
 * Strictly lowercase with the trailing period preserved across every placement.
 */
export const BrandWordmark: React.FC<BrandWordmarkProps> = ({
  tone = 'auto',
  size = 'md',
  weight = 'light',
  className = '',
}) => {
  const toneCls =
    tone === 'light'
      ? 'text-[#EAE1D4]'
      : tone === 'dark'
      ? 'text-[#050D1E]'
      : 'text-[#050D1E] dark:text-[#EAE1D4]';

  const sizeCls =
    size === 'sm'
      ? 'text-[1.25rem] tracking-[-0.02em]'
      : size === 'lg'
      ? 'text-[2.15rem] tracking-[-0.024em]'
      : size === 'xl'
      ? 'text-[clamp(2.65rem,7.2vw,4rem)] tracking-[-0.024em]'
      : 'text-[1.6rem] tracking-[-0.022em]';

  const weightCls = weight === 'regular' ? 'font-normal' : 'font-light';

  return (
    <span
      className={`font-logo lowercase leading-none whitespace-nowrap shrink-0 select-none ${weightCls} ${sizeCls} ${toneCls} ${className}`}
      style={{fontFeatureSettings: '"kern" 1, "liga" 1'}}
    >
      bookhaven.
    </span>
  );
};

interface BookhavenLogoProps {
  variant?: 'full' | 'symbol' | 'compact';
  tone?: 'auto' | 'dark' | 'light';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  weight?: 'light' | 'regular';
  className?: string;
}

/**
 * Approved final bookhaven. minimalist abstract open-book mark:
 * Flowing, curved, organic page forms with balanced geometry.
 * No stars, sparkles, or decorative embellishments.
 */
export const BookhavenLogo: React.FC<BookhavenLogoProps> = ({
  variant = 'full',
  tone = 'auto',
  size = 'md',
  weight = 'light',
  className = '',
}) => {
  const symbolWidth =
    variant === 'compact'
      ? 28
      : size === 'sm'
      ? 28
      : size === 'lg'
      ? 48
      : size === 'xl'
      ? 84
      : 34;
  const symbolHeight = Math.round((symbolWidth * 98) / 156);

  const fillCls =
    tone === 'light'
      ? 'fill-[#EAE1D4]'
      : tone === 'dark'
      ? 'fill-[#050D1E]'
      : 'fill-[#050D1E] dark:fill-[#EAE1D4]';

  const symbol = (
    <svg
      width={symbolWidth}
      height={symbolHeight}
      viewBox="0 0 156 98"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={`shrink-0 ${fillCls}`}
    >
      {/* Flowing main open-book wing (left page rising into curved right ribbon) */}
      <path d="M5.5,8 C28,7.5 52,16.5 71.5,45.5 C80,25 99,3 132,1 L132,9.2 C104,13 84,32 72.2,78 C62.5,58.5 41,44 5.5,43 Z" />
      {/* Right lower flowing page */}
      <path d="M155,23.5 C120,21.5 92,37 78.2,82.5 L77.6,96.5 C92.5,73 118,61.5 155,63.5 Z" />
      {/* Left lower tapered curved ribbon */}
      <path d="M0.5,52 C26,49.5 49,59 66.5,81.8 C47,66.2 25,61.2 0.5,63.2 Z" />
    </svg>
  );

  if (variant === 'symbol') {
    return (
      <span
        className={`inline-flex items-center justify-center ${className}`}
        aria-label="bookhaven."
      >
        {symbol}
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 ${className}`}
      aria-label="bookhaven."
    >
      {symbol}
      <BrandWordmark
        tone={tone}
        weight={weight}
        size={variant === 'compact' ? 'sm' : size}
        className="translate-y-[0.02em]"
      />
    </span>
  );
};
