'use client';

import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { motion } from 'framer-motion';
import { cn } from '@/lib/cn';

interface Category {
  slug: string;
  name: string;
  icon?: string;
}

interface CategoryFilterProps {
  categories: Category[];
  selectedCategory: string;
  onSelectCategory: (category: string) => void;
  locale: string;
}

export function CategoryFilter({
  categories,
  selectedCategory,
  onSelectCategory,
  locale,
}: CategoryFilterProps) {
  const t = useTranslations();

  return (
    <div className="flex flex-wrap gap-2 mb-6">
      <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
        <Button
          variant={selectedCategory === 'all' ? 'default' : 'outline'}
          size="sm"
          onClick={() => onSelectCategory('all')}
          className={cn(
            selectedCategory === 'all' && 'bg-gradient-to-r from-violet-600 to-purple-600'
          )}
        >
          {t('categories.all')}
        </Button>
      </motion.div>

      {categories.map((category) => (
        <motion.div
          key={category.slug}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <Button
            variant={selectedCategory === category.slug ? 'default' : 'outline'}
            size="sm"
            onClick={() => onSelectCategory(category.slug)}
            className={cn(
              selectedCategory === category.slug && 'bg-gradient-to-r from-violet-600 to-purple-600'
            )}
          >
            {category.name}
          </Button>
        </motion.div>
      ))}
    </div>
  );
}
