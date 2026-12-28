import React from 'react';
import {Star} from 'lucide-react';

interface StarRatingProps {
  value: number;
  onChange?: (rating: number) => void;
  size?: 'sm' | 'md' | 'lg';
  readOnly?: boolean;
}

export const StarRating: React.FC<StarRatingProps> = ({
  value,
  onChange,
  size = 'md',
  readOnly = false,
}) => {
  const iconSize = size === 'sm' ? 'h-3.5 w-3.5' : size === 'lg' ? 'h-5 w-5' : 'h-4 w-4';
  return (
    <div className="inline-flex items-center gap-0.5" role={readOnly ? 'img' : 'group'} aria-label={`${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((star) => {
        const filled = star <= value;
        if (readOnly) {
          return (
            <Star
              key={star}
              className={`${iconSize} ${
                filled
                  ? 'fill-[#C6A979] text-[#C6A979]'
                  : 'text-[#111B2E]/20 dark:text-[#F4EFE7]/20'
              }`}
            />
          );
        }
        return (
          <button
            key={star}
            type="button"
            onClick={() => onChange?.(star === value ? 0 : star)}
            className="flex h-8 w-8 items-center justify-center rounded-md transition-transform hover:scale-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#C6A979]"
            aria-label={`Rate ${star} stars`}
          >
            <Star
              className={`${iconSize} ${
                filled
                  ? 'fill-[#C6A979] text-[#C6A979]'
                  : 'text-[#111B2E]/25 hover:text-[#C6A979]/70 dark:text-[#F4EFE7]/25'
              }`}
            />
          </button>
        );
      })}
    </div>
  );
};
