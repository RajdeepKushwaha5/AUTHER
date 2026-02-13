/**
 * API Test Script - Test creating a post through the API
 */

const API_URL = 'http://localhost:8081/api';

async function testCreatePost() {
  console.log('\n🧪 Testing Post Creation API...\n');

  try {
    // Test data
    const testPost = {
      title: 'My First AUTHΞR Post',
      content: JSON.stringify({
        type: 'doc',
        content: [
          {
            type: 'paragraph',
            content: [
              {
                type: 'text',
                text: 'This is a test post created to verify the full-stack integration! 🎉'
              }
            ]
          }
        ]
      }),
      excerpt: 'Testing the database and API integration',
      tags: ['test', 'first-post', 'database'],
      status: 'PUBLISHED'
    };

    console.log('📝 Creating test post...');
    console.log('Title:', testPost.title);
    console.log('Tags:', testPost.tags.join(', '));
    console.log('\n⚠️  Note: This requires authentication.');
    console.log('Please create a post manually through the UI at http://localhost:8081/editor\n');

    console.log('After creating the post, run:');
    console.log('  node --import tsx scripts/verify-data.ts');
    console.log('\nTo verify it was saved to the database!\n');

  } catch (error) {
    console.error('❌ Error:', error);
  }
}

testCreatePost();
