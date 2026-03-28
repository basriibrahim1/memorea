#!/usr/bin/env tsx
/**
 * Seed products and users with new localization structure
 */

import { db } from '@/db';
import { products, productTranslations, productPrices, categories, users } from '@/db/schema';
import { eq } from 'drizzle-orm';
import bcrypt from 'bcryptjs';

const productsData = [
  {
    id: "mem-001",
    slug: "professional-resume-pack",
    categoryId: "cat_document",
    image: "/assets/products/resume-01.jpg",
    canvaLink: "https://canva.com/template/example-resume",
    priceIDR: 75000,
    priceUSD: 5.00,
    rating: 4.9,
    isFeatured: true, // Featured
    translations: {
      en: {
        title: "Professional Resume Pack",
        description: "Modern and clean resume template for your career. Includes 5 different designs that can be easily customized in Canva."
      },
      id: {
        title: "Paket Resume Profesional",
        description: "Template resume modern dan bersih untuk karir Anda. Termasuk 5 desain berbeda yang dapat disesuaikan dengan mudah di Canva."
      }
    }
  },
  {
    id: "mem-002",
    slug: "social-media-bundle",
    categoryId: "cat_social",
    image: "/assets/products/social-01.jpg",
    canvaLink: "https://canva.com/template/example-social",
    priceIDR: 150000,
    priceUSD: 10.00,
    rating: 4.8,
    isFeatured: true, // Featured
    translations: {
      en: {
        title: "Social Media Bundle",
        description: "100+ templates for Instagram, Facebook, and Twitter. Perfect for businesses and influencers."
      },
      id: {
        title: "Paket Media Sosial",
        description: "100+ template untuk Instagram, Facebook, dan Twitter. Cocok untuk bisnis dan influencer."
      }
    }
  },
  {
    id: "mem-003",
    slug: "business-presentation",
    categoryId: "cat_presentation",
    image: "/assets/products/presentation-01.jpg",
    canvaLink: "https://canva.com/template/example-presentation",
    priceIDR: 120000,
    priceUSD: 8.00,
    rating: 4.7,
    isFeatured: false,
    translations: {
      en: {
        title: "Business Presentation",
        description: "Professional presentation template for pitch decks, annual reports, and business meetings."
      },
      id: {
        title: "Presentasi Bisnis",
        description: "Template presentasi profesional untuk pitch deck, laporan tahunan, dan meeting bisnis."
      }
    }
  },
  {
    id: "mem-004",
    slug: "marketing-kit",
    categoryId: "cat_marketing",
    image: "/assets/products/marketing-01.jpg",
    canvaLink: "https://canva.com/template/example-marketing",
    priceIDR: 200000,
    priceUSD: 13.00,
    rating: 4.9,
    isFeatured: true, // Featured
    translations: {
      en: {
        title: "Complete Marketing Kit",
        description: "Complete package for marketing needs: brochures, flyers, business cards, and banners."
      },
      id: {
        title: "Marketing Kit Lengkap",
        description: "Paket lengkap untuk kebutuhan pemasaran: brosur, flyer, kartu nama, dan banner."
      }
    }
  },
  {
    id: "mem-005",
    slug: "instagram-stories",
    categoryId: "cat_social",
    image: "/assets/products/instagram-01.jpg",
    canvaLink: "https://canva.com/template/example-instagram",
    priceIDR: 85000,
    priceUSD: 5.50,
    rating: 4.6,
    isFeatured: false,
    translations: {
      en: {
        title: "Instagram Stories Pack",
        description: "50 engaging Instagram Stories templates to boost your engagement."
      },
      id: {
        title: "Instagram Stories Pack",
        description: "50 template Instagram Stories yang menarik untuk meningkatkan engagement."
      }
    }
  },
  {
    id: "mem-006",
    slug: "cv-creative",
    categoryId: "cat_document",
    image: "/assets/products/cv-01.jpg",
    canvaLink: "https://canva.com/template/example-cv",
    priceIDR: 65000,
    priceUSD: 4.50,
    rating: 4.8,
    isFeatured: false,
    translations: {
      en: {
        title: "Creative CV",
        description: "Creative CV template for creative industries. Stand out from other applicants."
      },
      id: {
        title: "CV Kreatif",
        description: "Template CV kreatif untuk industri kreatif. Berdiri dari pelamar lainnya."
      }
    }
  }
];

async function seedProducts() {
  console.log('🌱 Seeding products with localization...\n');

  const now = new Date().toISOString();

  for (const product of productsData) {
    // Check if product exists
    const existing = await db.query.products.findFirst({
      where: eq(products.slug, product.slug),
    });

    // Create/Update base product (without prices)
    const productData = {
      id: product.id,
      categoryId: product.categoryId,
      slug: product.slug,
      image: product.image,
      canvaLink: product.canvaLink,
      rating: product.rating,
      reviewCount: 0,
      downloadCount: 0,
      isFeatured: product.isFeatured,
      isActive: true,
      createdAt: now,
      updatedAt: now,
    };

    if (existing) {
      await db.update(products).set(productData).where(eq(products.id, product.id));
      console.log(`✏️  Updated: ${product.translations.en.title}`);
    } else {
      await db.insert(products).values(productData);
      console.log(`✅ Created: ${product.translations.en.title}`);
    }

    // Create translations for each locale
    for (const [locale, translation] of Object.entries(product.translations)) {
      const existingTranslation = await db.query.productTranslations.findFirst({
        where: (pt, { and, eq }) => and(
          eq(pt.productId, product.id),
          eq(pt.locale, locale)
        ),
      });

      const translationData = {
        id: `${product.id}_${locale}`,
        productId: product.id,
        locale,
        title: (translation as any).title,
        description: (translation as any).description,
        createdAt: now,
        updatedAt: now,
      };

      if (existingTranslation) {
        await db.update(productTranslations).set(translationData).where(eq(productTranslations.id, existingTranslation.id));
      } else {
        await db.insert(productTranslations).values(translationData);
      }
    }

    // Create prices for each currency
    const pricesData = [
      {
        id: `${product.id}_IDR`,
        productId: product.id,
        currency: 'IDR',
        amount: product.priceIDR,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: `${product.id}_USD`,
        productId: product.id,
        currency: 'USD',
        amount: product.priceUSD,
        createdAt: now,
        updatedAt: now,
      },
    ];

    for (const priceData of pricesData) {
      const existingPrice = await db.query.productPrices.findFirst({
        where: (pp, { and, eq }) => and(
          eq(pp.productId, product.id),
          eq(pp.currency, priceData.currency)
        ),
      });

      if (existingPrice) {
        await db.update(productPrices).set(priceData).where(eq(productPrices.id, existingPrice.id));
      } else {
        await db.insert(productPrices).values(priceData);
      }
    }
  }

  console.log('\n✅ Products seeded successfully!');
  console.log(`   Total: ${productsData.length} products\n`);

  // Seed users
  console.log('👥 Seeding users...\n');

  const usersToSeed = [
    {
      id: 'admin_001',
      name: 'Admin User',
      email: 'admin@memorea.com',
      password: 'admin123',
      role: 'admin',
    },
    {
      id: 'user_001',
      name: 'Test User',
      email: 'user@memorea.com',
      password: 'user123',
      role: 'user',
    },
    {
      id: 'user_002',
      name: 'John Doe',
      email: 'john@example.com',
      password: 'password123',
      role: 'user',
    },
  ];

  const userSeedTime = new Date().toISOString();
  let usersCreated = 0;
  let usersUpdated = 0;

  for (const userData of usersToSeed) {
    const existingUser = await db.query.users.findFirst({
      where: eq(users.email, userData.email),
    });

    const hashedPassword = await bcrypt.hash(userData.password, 10);

    if (existingUser) {
      await db.update(users).set({
        name: userData.name,
        password: hashedPassword,
        role: userData.role,
        isActive: true,
        updatedAt: userSeedTime,
      }).where(eq(users.email, userData.email));
      usersUpdated++;
      console.log(`✏️  Updated: ${userData.email}`);
    } else {
      await db.insert(users).values({
        id: userData.id,
        name: userData.name,
        email: userData.email,
        password: hashedPassword,
        role: userData.role,
        isActive: true,
        emailVerified: userSeedTime,
        createdAt: userSeedTime,
        updatedAt: userSeedTime,
      });
      usersCreated++;
      console.log(`✅ Created: ${userData.email}`);
    }
  }

  console.log(`\n✅ Users seeded successfully!`);
  console.log(`   Created: ${usersCreated}, Updated: ${usersUpdated}\n`);
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('🔐 Login Credentials:');
  console.log('   👑 Admin: admin@memorea.com / admin123');
  console.log('   👤 User:  user@memorea.com / user123');
  console.log('   👤 John:  john@example.com / password123');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
}

seedProducts().catch((error) => {
  console.error('❌ Error seeding:', error);
  process.exit(1);
});
