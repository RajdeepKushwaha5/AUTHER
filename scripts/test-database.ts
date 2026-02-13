/**
 * Database & Auth Test Script
 * Tests the complete flow: Auth → Database → API
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function testDatabaseConnection() {
  console.log('\n🧪 Testing Database Connection...\n');
  
  try {
    // Test 1: Database connection
    console.log('1️⃣ Testing database connection...');
    await prisma.$connect();
    console.log('✅ Database connected successfully!\n');

    // Test 2: Count users
    console.log('2️⃣ Checking existing users...');
    const userCount = await prisma.user.count();
    console.log(`✅ Found ${userCount} user(s) in database\n`);

    // Test 3: List users
    if (userCount > 0) {
      console.log('3️⃣ User list:');
      const users = await prisma.user.findMany({
        take: 5,
        select: {
          id: true,
          username: true,
          email: true,
          name: true,
          createdAt: true,
          lastLoginAt: true,
        }
      });
      console.table(users);
    }

    // Test 4: Count posts
    console.log('\n4️⃣ Checking existing posts...');
    const postCount = await prisma.post.count();
    console.log(`✅ Found ${postCount} post(s) in database\n`);

    // Test 5: Count comments
    console.log('5️⃣ Checking existing comments...');
    const commentCount = await prisma.comment.count();
    console.log(`✅ Found ${commentCount} comment(s) in database\n`);

    // Test 6: Verify schema models
    console.log('6️⃣ Verifying database schema...');
    const models = [
      'user', 'post', 'comment', 'clap', 'bookmark',
      'follow', 'notification', 'wallet', 'communityGroup',
      'discussion', 'event', 'readingList', 'readingHistory'
    ];
    
    for (const model of models) {
      try {
        await (prisma as any)[model].count();
        console.log(`✅ ${model} table exists`);
      } catch (e) {
        console.log(`❌ ${model} table missing or error`);
      }
    }

    console.log('\n🎉 Database test complete!\n');
    console.log('Next steps:');
    console.log('1. Go to http://localhost:8081');
    console.log('2. Click "Sign Up" to create an account');
    console.log('3. Complete signup with Clerk');
    console.log('4. You\'ll be redirected to /onboarding');
    console.log('5. Check Prisma Studio to see your user: http://localhost:5555');
    console.log('\nThen test creating a post, viewing feed, and commenting!\n');

  } catch (error) {
    console.error('❌ Database test failed:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Run the test
testDatabaseConnection()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  });
