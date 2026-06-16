import React from 'react';

const RatingStars = ({ rating, max = 5, interactive = false, onRate, size = 'md' }) => {
  const sizes = { sm: 'text-sm', md: 'text-xl', lg: 'text-2xl' };

  return (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: max }, (_, i) => {
        const filled = i + 1 <= Math.round(rating);
        return (
          <button
            key={i}
            onClick={() => interactive && onRate && onRate(i + 1)}
            disabled={!interactive}
            className={`${sizes[size]} transition-transform ${interactive ? 'cursor-pointer hover:scale-110' : 'cursor-default'}`}
            title={interactive ? `Rate ${i + 1} star${i + 1 !== 1 ? 's' : ''}` : undefined}
          >
            <span className={filled ? 'text-yellow-400' : 'text-gray-600'}>★</span>
          </button>
        );
      })}
    </div>
  );
};

export default RatingStars;
