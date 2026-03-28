import { NextResponse } from 'next/server';
import { db } from '@/db';
import { categories, categoryTranslations } from '@/db/schema';
import { eq, desc } from 'drizzle-orm';

// GET /api/products/categories - Get all categories with locale-specific names
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const locale = searchParams.get('locale') || 'id';

    const result = await db.query.categories.findMany({
      where: eq(categories.isActive, true),
      with: {
        translations: {
          where: eq(categoryTranslations.locale, locale),
        },
      },
      orderBy: [desc(categories.sortOrder)],
    });

    // Transform to include both slug and localized name
    const categoriesWithNames = result.map(c => {
      const translation = c.translations.find(t => t.locale === locale);
      return {
        id: c.id,
        slug: c.slug,
        name: translation?.name || c.slug,
        icon: c.icon,
      };
    });

    return NextResponse.json(categoriesWithNames);
  } catch (error) {
    console.error('Error fetching categories:', error);
    return NextResponse.json(
      { error: 'Failed to fetch categories' },
      { status: 500 }
    );
  }
}
