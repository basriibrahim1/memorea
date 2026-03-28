#!/usr/bin/env tsx
/**
 * Migration script to add categories table and update products
 * Run with: npm run migrate:categories
 */

import { db } from '@/db';
import { categories } from '@/db/schema';
import { eq } from 'drizzle-orm';

const categoriesData = [
  {
    id: 'cat_social',
    slug: 'social',
    name: 'Social Media',
    nameEn: 'Social Media',
    nameId: 'Media Sosial',
    description: 'Templates for social media posts, stories, and more',
    icon: '📱',
    sortOrder: 1,
  },
  {
    id: 'cat_document',
    slug: 'document',
    name: 'Documents',
    nameEn: 'Documents',
    nameId: 'Dokumen',
    description: 'Professional document templates',
    icon: '📄',
    sortOrder: 2,
  },
  {
    id: 'cat_presentation',
    slug: 'presentation',
    name: 'Presentations',
    nameEn: 'Presentations',
    nameId: 'Presentasi',
    description: 'Business and educational presentation templates',
    icon: '📊',
    sortOrder: 3,
  },
  {
    id: 'cat_marketing',
    slug: 'marketing',
    name: 'Marketing',
    nameEn: 'Marketing',
    nameId: 'Pemasaran',
    description: 'Marketing materials and promotional templates',
    icon: '📢',
    sortOrder: 4,
  },
  {
    id: 'cat_resume',
    slug: 'resume',
    name: 'Resume & CV',
    nameEn: 'Resume & CV',
    nameId: 'Resume & CV',
    description: 'Professional resume and CV templates',
    icon: '👤',
    sortOrder: 5,
  },
];

async function migrateCategories() {
  console.log('🔄 Starting categories migration...');

  const now = new Date().toISOString();

  for (const category of categoriesData) {
    const existing = await db.query.categories.findFirst({
      where: eq(categories.slug, category.slug),
    });

    if (existing) {
      console.log(`⏭️  Category exists: ${category.slug}`);
      continue;
    }

    await db.insert(categories).values({
      ...category,
      isActive: true,
      createdAt: now,
      updatedAt: now,
    });

    console.log(`✅ Created category: ${category.slug}`);
  }

  console.log('✅ Categories migration completed!');
}

migrateCategories().catch((error) => {
  console.error('❌ Error migrating categories:', error);
  process.exit(1);
});
