import { NextResponse } from 'next/server';
import { db } from '@/db';
import { products, productTranslations, productPrices, categories, categoryTranslations } from '@/db/schema';
import { eq, and, desc } from 'drizzle-orm';

// GET /api/products/related - Get related products by same category
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const productId = searchParams.get('productId');
    const locale = searchParams.get('locale') || 'id';
    const limit = parseInt(searchParams.get('limit') || '4');

    if (!productId) {
      return NextResponse.json([]);
    }

    // Get the product to find its category
    const product = await db.query.products.findFirst({
      where: eq(products.id, productId),
    });

    if (!product || !product.categoryId) {
      return NextResponse.json([]);
    }

    // Get related products in same category
    const result = await db.query.products.findMany({
      where: and(
        eq(products.categoryId, product.categoryId),
        eq(products.isActive, true),
      ),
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
      limit: limit + 1,
      orderBy: [desc(products.createdAt)],
    });

    // Filter out current product and transform
    const related = result
      .filter(p => p.id !== productId)
      .slice(0, limit)
      .map(p => {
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
          rating: p.rating,
          category: categoryTranslation?.name || p.categoryId,
          categorySlug: p.category?.slug,
          image: p.image,
          canvaLink: p.canvaLink,
        };
      });

    return NextResponse.json(related);
  } catch (error) {
    console.error('Error fetching related products:', error);
    return NextResponse.json(
      { error: 'Failed to fetch related products' },
      { status: 500 }
    );
  }
}
