'use client';

import { Star } from 'lucide-react';
import { cn } from '@/lib/cn';

interface RatingProps {
  value: number;
  max?: number;
  size?: 'sm' | 'md' | 'lg';
  showValue?: boolean;
  className?: string;
}

/**
 * Rating component with star icons
 */
export function Rating({ value, max = 5, size = 'md', showValue = true, className }: RatingProps) {
  const sizes = {
    sm: 'h-3 w-3',
    md: 'h-4 w-4',
    lg: 'h-5 w-5',
  };

  const textSizes = {
    sm: 'text-xs',
    md: 'text-sm',
    lg: 'text-base',
  };

  return (
    <div className={cn('flex items-center gap-1', className)}>
      <div className="flex items-center">
        {[...Array(max)].map((_, i) => (
          <Star
            key={i}
            className={cn(
              sizes[size],
              i < Math.floor(value) ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300 dark:text-gray-600'
            )}
          />
        ))}
      </div>
      {showValue && <span className={cn('font-medium', textSizes[size])}>{value.toFixed(1)}</span>}
    </div>
  );
}
