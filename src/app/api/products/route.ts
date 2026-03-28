import { NextResponse } from 'next/server';
import { db } from '@/db';
import { products, productTranslations, categories, categoryTranslations } from '@/db/schema';
import { eq, desc, like, and, inArray } from 'drizzle-orm';

// GET /api/products - Get all products with locale-specific translations
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const locale = searchParams.get('locale') || 'id';
    const category = searchParams.get('category');
    const search = searchParams.get('search');

    // Build base query
    let whereConditions = [];

    if (search) {
      // Search in product translations
      const translations = await db.query.productTranslations.findMany({
        where: like(productTranslations.title, `%${search}%`),
      });
      const productIds = translations.map(t => t.productId);
      if (productIds.length > 0) {
        whereConditions.push(inArray(products.id, productIds));
      } else {
        return NextResponse.json([]);
      }
    }

    if (category && category !== 'all') {
      const categoryData = await db.query.categories.findFirst({
        where: eq(categories.slug, category),
      });
      if (categoryData) {
        whereConditions.push(eq(products.categoryId, categoryData.id));
      }
    }

    const whereClause = whereConditions.length > 0 
      ? and(...whereConditions) 
      : undefined;

    // Fetch products with translations and prices
    const result = await db.query.products.findMany({
      where: whereClause,
      with: {
        translations: {
          where: eq(productTranslations.locale, locale),
        },
        prices: true,
        category: {
          with: {
            translations: {
              where: eq(categoryTranslations.locale, locale),
            },
          },
        },
      },
      orderBy: [desc(products.createdAt)],
    });

    // Transform to frontend format
    const transformedProducts = result.map(p => {
      const translation = p.translations.find(t => t.locale === locale) || p.translations[0];
      const categoryTranslation = p.category?.translations?.find(t => t.locale === locale);

      // Format prices as array
      const prices = p.prices.map(price => ({
        currency: price.currency,
        amount: price.amount,
      }));
      
      // Get price for current locale
      const localePrice = locale === 'en' 
        ? p.prices.find(pr => pr.currency === 'USD')?.amount || 0
        : p.prices.find(pr => pr.currency === 'IDR')?.amount || 0;
      
      return {
        id: p.id,
        slug: p.slug,
        title: translation?.title || 'Untitled',
        description: translation?.description || '',
        price: localePrice,
        prices: prices,
        translations: p.translations.map(t => ({
          locale: t.locale,
          title: t.title,
        })),
        rating: p.rating,
        category: categoryTranslation?.name || p.categoryId,
        categorySlug: p.category?.slug || p.categoryId,
        image: p.image,
        canvaLink: p.canvaLink,
        isFeatured: p.isFeatured,
      };
    });

    return NextResponse.json(transformedProducts);
  } catch (error) {
    console.error('Error fetching products:', error);
    return NextResponse.json(
      { error: 'Failed to fetch products' },
      { status: 500 }
    );
  }
}
