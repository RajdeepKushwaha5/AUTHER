/**
 * Find Clerk User ID Helper
 * Lists all users in the database with their Clerk IDs
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('\n🔍 Finding users in database...\n');

  const users = await prisma.user.findMany({
    select: {
      clerkId: true,
      email: true,
      username: true,
      name: true,
      createdAt: true,
    },
    orderBy: {
      createdAt: 'desc',
    },
  });

  if (users.length === 0) {
    console.log('❌ No users found in database.');
    console.log('\n💡 Make sure you have signed in to the platform at least once.\n');
    return;
  }

  console.log(`Found ${users.length} user(s):\n`);
  console.log('='.repeat(80));

  users.forEach((user, index) => {
    console.log(`\n${index + 1}. ${user.name || user.username || 'Unknown'}`);
    console.log(`   Email:     ${user.email}`);
    console.log(`   Username:  ${user.username}`);
    console.log(`   Clerk ID:  ${user.clerkId}`);
    console.log(`   Created:   ${user.createdAt.toLocaleDateString()}`);
  });

  console.log('\n' + '='.repeat(80));
  console.log('\n💡 To populate an account, run:');
  console.log('   npx tsx scripts/populate-data.ts <CLERK_ID>');
  console.log('\n📋 Example:');
  console.log(`   npx tsx scripts/populate-data.ts ${users[0].clerkId}\n`);
}

main()
  .catch((e) => {
    console.error('\n❌ Error:', e.message);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
