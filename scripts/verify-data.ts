/**
 * Verify Data Script - Check if posts/comments are in database
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function verifyData() {
  console.log('\n🔍 Verifying Database Data...\n');

  try {
    await prisma.$connect();

    // Check users
    console.log('👥 USERS:');
    const users = await prisma.user.findMany({
      select: {
        id: true,
        clerkId: true,
        username: true,
        email: true,
        name: true,
        _count: {
          select: {
            posts: true,
            comments: true,
            claps: true,
          }
        }
      }
    });
    console.table(users.map(u => ({
      clerkId: u.clerkId,
      username: u.username,
      name: u.name,
      posts: u._count.posts,
      comments: u._count.comments,
      claps: u._count.claps,
    })));

    // Check posts
    console.log('\n📝 POSTS:');
    const posts = await prisma.post.findMany({
      select: {
        id: true,
        title: true,
        slug: true,
        status: true,
        createdAt: true,
        author: {
          select: {
            username: true,
          }
        },
        _count: {
          select: {
            comments: true,
            claps: true,
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    if (posts.length === 0) {
      console.log('❌ No posts found. Create one at http://localhost:8081/editor');
    } else {
      console.table(posts.map(p => ({
        title: p.title,
        author: p.author.username,
        status: p.status,
        comments: p._count.comments,
        claps: p._count.claps,
        created: p.createdAt.toLocaleString(),
      })));
    }

    // Check comments
    console.log('\n💬 COMMENTS:');
    const comments = await prisma.comment.findMany({
      select: {
        id: true,
        content: true,
        createdAt: true,
        author: {
          select: {
            username: true,
          }
        },
        post: {
          select: {
            title: true,
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    if (comments.length === 0) {
      console.log('❌ No comments found. Add one to a post!');
    } else {
      console.table(comments.map(c => ({
        author: c.author.username,
        post: c.post.title,
        content: c.content.substring(0, 50) + '...',
        created: c.createdAt.toLocaleString(),
      })));
    }

    console.log('\n✅ Verification complete!\n');

  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

verifyData();
