/**
 * Script to create or update admin user
 * Usage: npx tsx scripts/create-admin.ts <email>
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function createAdmin(email: string) {
  try {
    // Find user by email
    const user = await prisma.user.findUnique({
      where: { email },
      select: {
        id: true,
        email: true,
        username: true,
        name: true,
        role: true,
      },
    });

    if (!user) {
      console.error(`❌ User with email "${email}" not found.`);
      console.log('\n📝 Please sign up first through the app at /sign-up');
      process.exit(1);
    }

    if (user.role === 'ADMIN') {
      console.log(`✅ User "${user.username}" (${user.email}) is already an ADMIN`);
      process.exit(0);
    }

    // Update user role to ADMIN
    const updatedUser = await prisma.user.update({
      where: { email },
      data: { role: 'ADMIN' },
      select: {
        id: true,
        email: true,
        username: true,
        name: true,
        role: true,
      },
    });

    console.log('\n✅ Admin user created successfully!');
    console.log('\n📋 Admin Credentials:');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log(`Email:    ${updatedUser.email}`);
    console.log(`Username: ${updatedUser.username}`);
    console.log(`Name:     ${updatedUser.name || 'N/A'}`);
    console.log(`Role:     ${updatedUser.role}`);
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
    console.log('🔑 You can now access admin features by signing in with this account.');
    console.log('🌐 Admin panel should be available at /admin or /dashboard');
  } catch (error) {
    console.error('❌ Error creating admin user:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

// Get email from command line arguments
const email = process.argv[2];

if (!email) {
  console.error('❌ Please provide an email address');
  console.log('\nUsage: npx tsx scripts/create-admin.ts <email>');
  console.log('Example: npx tsx scripts/create-admin.ts admin@example.com');
  process.exit(1);
}

createAdmin(email);
