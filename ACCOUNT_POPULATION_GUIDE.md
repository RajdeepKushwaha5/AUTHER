# 🎨 Account Population Guide

This guide shows you how to populate your AUTHΞR account with realistic demo data.

## 📋 Prerequisites

1. You must be signed in to the platform (so your user account exists in the database)
2. You need your Clerk User ID

## 🔍 Finding Your Clerk User ID

### Method 1: From the Database (Easiest)
1. Sign in to your AUTHΞR account
2. Run this command:
   ```powershell
   npx tsx -e "import { PrismaClient } from '@prisma/client'; const prisma = new PrismaClient(); prisma.user.findMany({ select: { clerkId: true, email: true, username: true } }).then(console.log).finally(() => prisma.$disconnect())"
   ```
3. Find your email in the results and copy the `clerkId`

### Method 2: From Browser Console
1. Sign in to AUTHΞR
2. Open browser DevTools (F12)
3. Go to Console tab
4. Type: `localStorage` or `sessionStorage` and look for Clerk session data
5. Your Clerk ID starts with `user_`

### Method 3: Check Clerk Dashboard
1. Go to your Clerk Dashboard
2. Navigate to Users
3. Find your account and copy the User ID

## 🚀 Running the Population Script

Once you have your Clerk User ID, run:

```powershell
npx tsx scripts/populate-data.ts YOUR_CLERK_USER_ID
```

**Example:**
```powershell
npx tsx scripts/populate-data.ts user_2abc123def456ghi
```

## 📦 What Gets Created

The script will populate your account with:

### ✅ Profile Updates
- Name: Alex Rivera
- Bio: Award-winning storyteller description
- Avatar & Cover Image (from Unsplash)
- Social links (Twitter, GitHub, LinkedIn)
- Website

### ✅ Settings Configuration
- Public profile enabled
- Notifications configured
- Privacy settings
- Twitter & GitHub integrations connected

### ✅ 3 Published Stories

1. **"The Midnight Café"** (Featured) 📚
   - Genre: Literary Fiction
   - 1,247 views
   - Tags: Fiction, Short Story
   - 8 min read

2. **"Digital Heart"** (Trending) 🤖
   - Genre: Science Fiction
   - 2,891 views
   - Tags: Sci-Fi, Fiction
   - 12 min read

3. **"The Garden of Forgotten Words"** ✨
   - Genre: Fantasy
   - 856 views
   - Tags: Fantasy, Poetry
   - 6 min read

### ✅ 1 Draft Story
- **"Echoes of Tomorrow"** (Work in Progress)
- Genre: Science Fiction
- 3 min read

### ✅ Engagement Metrics
- **29 claps** across stories
- **3 thoughtful comments** from readers
- **3 bookmarks**
- **2 followers**

### ✅ Demo Readers Created
- Sarah Chen (Avid reader and sci-fi enthusiast)
- Michael Torres (Fantasy writer and coffee addict)

### ✅ Reading List
- Name: "Favorites"
- 2 stories added
- Public visibility

### ✅ Tags System
- Fiction
- Short Story
- Sci-Fi
- Fantasy
- Poetry

## 🌟 What to Check After Running

Visit these pages to see your populated data:

### 1. Profile Page (`/profile/[username]`)
- ✅ Updated avatar and cover image
- ✅ Bio and description
- ✅ Social media links
- ✅ Story count and follower count

### 2. Dashboard (`/dashboard`)
- ✅ Published stories (3)
- ✅ Draft stories (1)
- ✅ Total views, claps, comments
- ✅ Recent activity

### 3. Feed/Home (`/`)
- ✅ Your published stories appear
- ✅ Featured badge on "The Midnight Café"
- ✅ Trending badge on "Digital Heart"

### 4. Individual Story Pages
- ✅ View counts visible
- ✅ Comments from Sarah and Michael
- ✅ Clap counts
- ✅ Bookmark indicators
- ✅ Tags displayed

### 5. Library (`/library`)
- ✅ "Favorites" reading list
- ✅ 2 stories in the list

### 6. Settings (`/settings`)
- ✅ All notification preferences configured
- ✅ Privacy settings set
- ✅ Twitter & GitHub integrations shown

## 🔄 Running Multiple Times

The script is **idempotent-safe** for some operations:
- Tags are created using `upsert` (won't duplicate)
- Demo users are created using `upsert` (won't duplicate)
- Stories will be created each time with unique slugs (timestamped)

⚠️ **Note:** Running multiple times will create **additional stories**, not replace existing ones.

## 🧹 Cleaning Up Demo Data

If you want to remove demo data:

```powershell
# Remove demo users
npx tsx -e "import { PrismaClient } from '@prisma/client'; const prisma = new PrismaClient(); prisma.user.deleteMany({ where: { email: { contains: '@demo.com' } } }).then(r => console.log('Deleted', r.count, 'demo users')).finally(() => prisma.$disconnect())"

# Remove your stories (be careful!)
# This removes ALL your stories
npx tsx -e "import { PrismaClient } from '@prisma/client'; const prisma = new PrismaClient(); const userId = 'YOUR_USER_ID'; prisma.post.deleteMany({ where: { authorId: userId } }).then(r => console.log('Deleted', r.count, 'posts')).finally(() => prisma.$disconnect())"
```

## 🐛 Troubleshooting

### Error: User not found
**Problem:** The Clerk ID doesn't exist in the database  
**Solution:** Make sure you've signed in to the platform at least once

### Error: Unique constraint violation
**Problem:** Demo users already exist  
**Solution:** Script handles this automatically with `upsert`, but if you see errors, manually delete demo users first

### Error: Cannot connect to database
**Problem:** Database connection string is invalid  
**Solution:** Check your `.env` file has correct `DATABASE_URL`

## 💡 Tips

1. **Before Running:** Take a screenshot of your current profile so you can see the difference
2. **Demo Mode:** This data is perfect for demos, screenshots, or testing features
3. **Customization:** Edit `scripts/populate-data.ts` to customize:
   - Story titles and content
   - Your profile bio and name
   - Number of stories created
   - Tag names and colors

## ✨ Next Steps

After populating:
1. Browse your profile to see the changes
2. Edit a story to test the editor
3. Try creating a new story
4. Test commenting on your own stories
5. Create additional reading lists
6. Update your settings

Enjoy your fully populated AUTHΞR account! 🎉
