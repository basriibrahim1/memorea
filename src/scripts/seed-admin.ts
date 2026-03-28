#!/usr/bin/env tsx
/**
 * Seed script to create admin user
 * Run with: npm run seed:admin
 */

import { db } from '@/db';
import { users } from '@/db/schema';
import { eq } from 'drizzle-orm';
import bcrypt from 'bcryptjs';

async function seedAdmin() {
  console.log('🌱 Seeding admin user...');

  const adminEmail = 'admin@memorea.com';
  const adminPassword = 'admin123';

  // Check if admin already exists
  const existingAdmin = await db.query.users.findFirst({
    where: eq(users.email, adminEmail),
  });

  if (existingAdmin) {
    console.log('✅ Admin user already exists!');
    console.log(`   Email: ${adminEmail}`);
    console.log(`   Password: ${adminPassword}`);
    return;
  }

  // Hash password
  const hashedPassword = await bcrypt.hash(adminPassword, 10);
  const now = new Date().toISOString();
  const adminId = `admin_${Date.now()}`;

  // Create admin user
  await db.insert(users).values({
    id: adminId,
    name: 'Admin',
    email: adminEmail,
    password: hashedPassword,
    role: 'admin',
    createdAt: now,
    updatedAt: now,
  });

  console.log('✅ Admin user created successfully!');
  console.log('');
  console.log('📧 Login credentials:');
  console.log(`   Email: ${adminEmail}`);
  console.log(`   Password: ${adminPassword}`);
  console.log('');
  console.log('⚠️  Please change the password after first login!');
}

seedAdmin().catch((error) => {
  console.error('❌ Error seeding admin:', error);
  process.exit(1);
});
