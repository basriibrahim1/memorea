'use client';

import { categoryConfig, type CategoryKey } from '@/config/site';
import { useLocale } from '@/hooks';
import { cn } from '@/lib/cn';

interface CategoryBadgeProps {
  category: string;
  className?: string;
  variant?: 'default' | 'outline';
}

/**
 * Category badge with automatic locale label
 */
export function CategoryBadge({ category, className, variant = 'default' }: CategoryBadgeProps) {
  const { locale } = useLocale();
  const config = categoryConfig[category as CategoryKey];

  if (!config) {
    return <span className={className}>{category}</span>;
  }

  const label = config.label[locale as 'en' | 'id'];
  const variants = {
    default: 'bg-gradient-to-r from-violet-600 to-purple-600 text-white border-0',
    outline: 'border border-violet-600 text-violet-600 bg-transparent',
  };

  return (
    <span className={cn('px-2.5 py-1 rounded-full text-xs font-medium', variants[variant], className)}>
      {label}
    </span>
  );
}
