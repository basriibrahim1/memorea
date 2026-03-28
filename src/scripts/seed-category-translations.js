#!/usr/bin/env node
/**
 * Seed category translations
 */

import { db } from './src/db/index.js';
import { categories, categoryTranslations } from './src/db/schema.js';
import { eq } from 'drizzle-orm';

const categoryTranslationsData = [
  {
    categoryId: 'cat_social',
    locale: 'id',
    name: 'Media Sosial',
    description: 'Template untuk platform media sosial',
  },
  {
    categoryId: 'cat_social',
    locale: 'en',
    name: 'Social Media',
    description: 'Templates for social media platforms',
  },
  {
    categoryId: 'cat_document',
    locale: 'id',
    name: 'Dokumen',
    description: 'Template untuk dokumen profesional',
  },
  {
    categoryId: 'cat_document',
    locale: 'en',
    name: 'Documents',
    description: 'Professional document templates',
  },
  {
    categoryId: 'cat_presentation',
    locale: 'id',
    name: 'Presentasi',
    description: 'Template untuk presentasi bisnis',
  },
  {
    categoryId: 'cat_presentation',
    locale: 'en',
    name: 'Presentations',
    description: 'Business presentation templates',
  },
  {
    categoryId: 'cat_marketing',
    locale: 'id',
    name: 'Pemasaran',
    description: 'Template untuk kebutuhan pemasaran',
  },
  {
    categoryId: 'cat_marketing',
    locale: 'en',
    name: 'Marketing',
    description: 'Marketing templates',
  },
  {
    categoryId: 'cat_resume',
    locale: 'id',
    name: 'Resume & CV',
    description: 'Template resume dan CV',
  },
  {
    categoryId: 'cat_resume',
    locale: 'en',
    name: 'Resume & CV',
    description: 'Resume and CV templates',
  },
];

async function seedCategoryTranslations() {
  console.log('🌱 Seeding category translations...');

  const now = new Date().toISOString();

  for (const data of categoryTranslationsData) {
    const id = `ct_${data.categoryId}_${data.locale}`;
    
    await db.insert(categoryTranslations).values({
      id,
      categoryId: data.categoryId,
      locale: data.locale,
      name: data.name,
      description: data.description,
      createdAt: now,
      updatedAt: now,
    }).onConflictDoUpdate({
      target: [categoryTranslations.id],
      set: {
        name: data.name,
        description: data.description,
        updatedAt: now,
      },
    });

    console.log(`  ✓ ${data.locale.toUpperCase()}: ${data.name}`);
  }

  console.log('✅ Category translations seeded successfully!');
}

seedCategoryTranslations().catch(console.error);
