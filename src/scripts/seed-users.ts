#!/usr/bin/env tsx
/**
 * Seed script to create test users
 * Run with: npm run seed:users
 */

import { db } from '@/db';
import { users } from '@/db/schema';
import { eq } from 'drizzle-orm';
import bcrypt from 'bcryptjs';

async function seedUsers() {
  console.log('🌱 Seeding users...');

  const usersToSeed = [
    {
      id: 'user_demo_001',
      name: 'Demo User',
      email: 'user@memorea.com',
      password: 'password',
      role: 'user',
    },
    {
      id: 'admin_demo_001',
      name: 'Admin',
      email: 'admin@memorea.com',
      password: 'admin123',
      role: 'admin',
    },
    {
      id: 'user_test_001',
      name: 'John Doe',
      email: 'john@example.com',
      password: 'password123',
      role: 'user',
    },
    {
      id: 'user_test_002',
      name: 'Jane Smith',
      email: 'jane@example.com',
      password: 'password123',
      role: 'user',
    },
  ];

  let created = 0;
  let updated = 0;

  for (const userData of usersToSeed) {
    const existingUser = await db.query.users.findFirst({
      where: eq(users.email, userData.email),
    });

    const hashedPassword = await bcrypt.hash(userData.password, 10);
    const now = new Date().toISOString();

    if (existingUser) {
      // Update existing user
      await db.update(users).set({
        name: userData.name,
        password: hashedPassword,
        role: userData.role,
        updatedAt: now,
      }).where(eq(users.email, userData.email));
      updated++;
      console.log(`✏️  Updated: ${userData.email}`);
    } else {
      // Create new user
      await db.insert(users).values({
        id: userData.id,
        name: userData.name,
        email: userData.email,
        password: hashedPassword,
        role: userData.role,
        createdAt: now,
        updatedAt: now,
      });
      created++;
      console.log(`✅ Created: ${userData.email}`);
    }
  }

  console.log('');
  console.log('✅ Users seeded successfully!');
  console.log(`   Created: ${created}, Updated: ${updated}`);
  console.log('');
  console.log('📧 Login credentials:');
  usersToSeed.forEach((u) => {
    console.log(`   ${u.role === 'admin' ? '👑' : '👤'} ${u.email} / ${u.password}`);
  });
}

seedUsers().catch((error) => {
  console.error('❌ Error seeding users:', error);
  process.exit(1);
});
