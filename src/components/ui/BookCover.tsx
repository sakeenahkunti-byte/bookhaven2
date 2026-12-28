import React, {useState} from 'react';
import {CoverPalette} from '../../types';

const PALETTE_CLASSES: Record<CoverPalette, {bg: string; border: string; text: string; muted: string}> = {
  navy: {
    bg: 'bg-gradient-to-br from-[#182640] via-[#111B2E] to-[#0B111C]',
    border: 'border-[#C6A979]/45',
    text: 'text-[#FAF7F2]',
    muted: 'text-[#DFC9A1]',
  },
  forest: {
    bg: 'bg-gradient-to-br from-[#2E5547] via-[#223F35] to-[#14261F]',
    border: 'border-[#C6A979]/40',
    text: 'text-[#FAF7F2]',
    muted: 'text-[#DFC9A1]',
  },
  ivory: {
    bg: 'bg-gradient-to-br from-[#FAF6EE] via-[#EFE9DC] to-[#E3D8C5]',
    border: 'border-[#111B2E]/25',
    text: 'text-[#111B2E]',
    muted: 'text-[#5C5346]',
  },
  umber: {
    bg: 'bg-gradient-to-br from-[#4F3B2E] via-[#3A2A20] to-[#241912]',
    border: 'border-[#DFC9A1]/40',
    text: 'text-[#FAF7F2]',
    muted: 'text-[#DFC9A1]',
  },
  slate: {
    bg: 'bg-gradient-to-br from-[#344252] via-[#24303D] to-[#161E28]',
    border: 'border-[#C6A979]/35',
    text: 'text-[#FAF7F2]',
    muted: 'text-[#CBD5E1]',
  },
  plum: {
    bg: 'bg-gradient-to-br from-[#3E2B3D] via-[#2C1E2B] to-[#1B111B]',
    border: 'border-[#C6A979]/40',
    text: 'text-[#FAF7F2]',
    muted: 'text-[#DFC9A1]',
  },
};

interface BookCoverProps {
  title: string;
  author: string;
  coverUrl?: string;
  palette?: CoverPalette;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export const BookCover: React.FC<BookCoverProps> = ({
  title,
  author,
  coverUrl,
  palette = 'navy',
  className = '',
  size = 'md',
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const style = PALETTE_CLASSES[palette] || PALETTE_CLASSES.navy;

  const titleSize =
    size === 'sm' ? 'text-[10px] leading-tight' : size === 'lg' ? 'text-xl leading-snug' : 'text-sm leading-snug';
  const authorSize = size === 'sm' ? 'text-[8px]' : size === 'lg' ? 'text-xs' : 'text-[10px]';
  const pad = size === 'sm' ? 'p-1.5' : size === 'lg' ? 'p-6' : 'p-3';

  if (coverUrl && !imgFailed) {
    return (
      <div
        className={`relative aspect-[2/3] overflow-hidden rounded-lg bg-[#EAE3D5] dark:bg-[#192638] shadow-[0_6px_20px_-6px_rgba(19,34,56,0.28)] dark:shadow-[0_10px_28px_-8px_rgba(0,0,0,0.65)] ${className}`}
      >
        <img
          src={coverUrl}
          alt={title}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover transition-transform duration-300 ease-out"
        />
        {/* Subtle book spine crease */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-2 bg-gradient-to-r from-black/22 via-black/5 to-transparent"
        />
      </div>
    );
  }

  return (
    <div
      className={`relative aspect-[2/3] overflow-hidden rounded-lg shadow-[0_6px_20px_-6px_rgba(19,34,56,0.28)] dark:shadow-[0_10px_28px_-8px_rgba(0,0,0,0.65)] ${style.bg} ${pad} flex flex-col justify-between ${className}`}
    >
      {/* Subtle inner spine crease */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 w-2.5 bg-gradient-to-r from-black/25 via-black/5 to-transparent"
      />
      {/* Embossed hairline frame */}
      <div
        className={`relative flex h-full w-full flex-col items-center justify-between border ${style.border} rounded-[3px] ${
          size === 'sm' ? 'p-1.5' : size === 'lg' ? 'p-5' : 'p-2.5'
        } text-center`}
      >
        <span className={`block h-px w-6 ${palette === 'ivory' ? 'bg-[#111B2E]/30' : 'bg-[#C6A979]/55'}`} />
        <p className={`font-serif-editorial font-semibold line-clamp-3 ${titleSize} ${style.text}`}>
          {title || 'Untitled'}
        </p>
        <p className={`line-clamp-2 font-medium tracking-wide ${authorSize} ${style.muted}`}>
          {author}
        </p>
      </div>
    </div>
  );
};
