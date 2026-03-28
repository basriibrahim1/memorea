import { NextResponse } from 'next/server';
import { db } from '@/db';
import { products, productTranslations, productPrices, categories, categoryTranslations } from '@/db/schema';
import { eq, and } from 'drizzle-orm';

// GET /api/products/[slug] - Get product by slug with locale-specific translation
export async function GET(
  request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { searchParams } = new URL(request.url);
    const locale = searchParams.get('locale') || 'id';
    const { slug } = await params;

    const result = await db.query.products.findFirst({
      where: eq(products.slug, slug),
      with: {
        translations: {
          where: and(eq(productTranslations.locale, locale)),
        },
        prices: true,
        category: {
          with: {
            translations: {
              where: and(eq(categoryTranslations.locale, locale)),
            },
          },
        },
      },
    });

    if (!result) {
      return NextResponse.json(
        { error: 'Product not found' },
        { status: 404 }
      );
    }

    const translation = result.translations.find(t => t.locale === locale) || result.translations[0];
    const categoryTranslation = result.category?.translations?.find(t => t.locale === locale);

    // Format prices as array
    const prices = result.prices.map(price => ({
      currency: price.currency,
      amount: price.amount,
    }));
    
    // Get price for current locale
    const localePrice = locale === 'en' 
      ? result.prices.find(pr => pr.currency === 'USD')?.amount || 0
      : result.prices.find(pr => pr.currency === 'IDR')?.amount || 0;

    return NextResponse.json({
      id: result.id,
      slug: result.slug,
      title: translation?.title || 'Untitled',
      description: translation?.description || '',
      price: localePrice,
      prices: prices,
      translations: result.translations.map(t => ({
        locale: t.locale,
        title: t.title,
        description: t.description,
      })),
      rating: result.rating,
      reviewCount: result.reviewCount,
      category: categoryTranslation?.name || result.categoryId,
      image: result.image,
      images: result.images ? JSON.parse(result.images) : [],
      canvaLink: result.canvaLink,
      isFeatured: result.isFeatured,
    });
  } catch (error) {
    console.error('Error fetching product:', error);
    return NextResponse.json(
      { error: 'Failed to fetch product' },
      { status: 500 }
    );
  }
}
