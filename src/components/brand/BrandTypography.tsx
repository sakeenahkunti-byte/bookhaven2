import React from 'react';

interface EditorialHeadingProps {
  children: React.ReactNode;
  as?: 'h1' | 'h2' | 'h3';
  size?: 'display' | 'hero' | 'section' | 'card';
  italic?: boolean;
  className?: string;
}

export const EditorialHeading: React.FC<EditorialHeadingProps> = ({
  children,
  as: Tag = 'h1',
  size = 'section',
  italic = false,
  className = '',
}) => {
  const sizeCls =
    size === 'hero'
      ? 'font-serif-editorial text-[clamp(2.5rem,5.4vw,4.75rem)] leading-[1.03] tracking-[-0.02em] font-medium'
      : size === 'display'
      ? 'font-display text-3xl sm:text-4xl tracking-[-0.03em] font-semibold'
      : size === 'section'
      ? 'font-display text-xl sm:text-2xl tracking-[-0.02em] font-semibold'
      : 'font-serif-editorial text-lg leading-snug font-semibold';

  return (
    <Tag
      className={`${sizeCls} ${italic ? 'italic' : ''} text-[#111B2E] dark:text-[#F4EFE7] ${className}`}
      style={{textWrap: 'balance'}}
    >
      {children}
    </Tag>
  );
};

export const BrandKicker: React.FC<{children: React.ReactNode; className?: string}> = ({
  children,
  className = '',
}) => (
  <p
    className={`text-xs font-medium tracking-[0.06em] text-[#8E7142] dark:text-[#DFC9A1] ${className}`}
  >
    {children}
  </p>
);

export const BrandStatNumber: React.FC<{
  value: string | number;
  suffix?: string;
  size?: 'md' | 'lg';
  className?: string;
}> = ({value, suffix, size = 'lg', className = ''}) => (
  <p
    className={`font-display tabular-nums tracking-[-0.03em] text-[#111B2E] dark:text-[#F4EFE7] ${
      size === 'lg' ? 'text-3xl font-semibold' : 'text-2xl font-semibold'
    } ${className}`}
  >
    {value}
    {suffix && (
      <span className="ml-1.5 font-sans text-xs font-normal tracking-normal text-[#6F6358] dark:text-[#A59789]">
        {suffix}
      </span>
    )}
  </p>
);
