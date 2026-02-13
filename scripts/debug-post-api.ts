/**
 * Debug Post Creation - Test the API endpoint directly
 */

async function testPostAPI() {
  console.log('\n🧪 Testing Post Creation API...\n');

  const API_URL = 'http://localhost:8081';
  
  try {
    // First, test if the server is responding
    console.log('1️⃣ Testing server health...');
    const pingResponse = await fetch(`${API_URL}/api/ping`);
    const pingData = await pingResponse.json();
    console.log('✅ Server is up:', pingData);

    // Try to create a post (this will fail without auth, but shows us the error)
    console.log('\n2️⃣ Testing POST /api/posts endpoint...');
    
    const testPost = {
      title: 'Test Post from Script',
      content: 'This is a test post content',
      excerpt: 'Test excerpt',
      tags: ['test'],
      status: 'PUBLISHED'
    };

    const response = await fetch(`${API_URL}/api/posts`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(testPost)
    });

    console.log('Response status:', response.status);
    console.log('Response headers:', Object.fromEntries(response.headers.entries()));
    
    const data = await response.json();
    console.log('Response data:', data);

    if (response.status === 401) {
      console.log('\n✅ Expected result: 401 Unauthorized (authentication required)');
      console.log('\n📝 This means:');
      console.log('   - Server is working ✅');
      console.log('   - API route exists ✅');
      console.log('   - Authentication is required ✅');
      console.log('\n💡 To fix "Publishing Failed" in the browser:');
      console.log('   1. Make sure you\'re signed in with Clerk');
      console.log('   2. Check browser console for detailed error messages');
      console.log('   3. Verify VITE_API_URL in .env is http://localhost:8081');
      console.log('   4. Restart the dev server (npm run dev)');
    } else if (response.ok) {
      console.log('\n✅ Post created successfully!');
      console.log('Post data:', data);
    } else {
      console.log('\n❌ Unexpected error:', data);
    }

  } catch (error) {
    console.error('\n❌ Error connecting to server:', error);
    console.log('\n💡 Make sure the dev server is running:');
    console.log('   npm run dev');
  }
}

testPostAPI();
