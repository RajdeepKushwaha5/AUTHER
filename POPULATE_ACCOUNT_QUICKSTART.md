# 🎯 Quick Start: Populate Your Account

This is a 3-step guide to populate your AUTHΞR account with realistic demo data.

## Step 1: Find Your Clerk User ID

Run this command:

```powershell
npx tsx scripts/find-clerk-id.ts
```

This will show all users in your database. Copy your `Clerk ID` (starts with `user_`).

## Step 2: Run Population Script

Replace `YOUR_CLERK_ID` with the ID from Step 1:

```powershell
npx tsx scripts/populate-data.ts YOUR_CLERK_ID
```

**Example:**
```powershell
npx tsx scripts/populate-data.ts user_2abc123def456
```

## Step 3: View Results

Visit your platform and check:

- **Profile** - Updated bio, avatar, social links
- **Dashboard** - 3 published stories, 1 draft
- **Feed** - Stories with views, claps, comments
- **Library** - Reading list with favorite stories
- **Settings** - All preferences configured

## What You'll Get

✅ **Profile:** Complete bio, avatar, cover image, social links  
✅ **3 Published Stories:** "The Midnight Café", "Digital Heart", "The Garden of Forgotten Words"  
✅ **1 Draft:** "Echoes of Tomorrow"  
✅ **Engagement:** 29 claps, 3 comments, 3 bookmarks, 2 followers  
✅ **Reading List:** "Favorites" with 2 stories  
✅ **Settings:** All notifications, privacy, and integrations configured  

## 📚 Full Documentation

For detailed information, see [`ACCOUNT_POPULATION_GUIDE.md`](./ACCOUNT_POPULATION_GUIDE.md)

---

**Need Help?**
- Make sure you've signed in to the platform before running the script
- Your Clerk ID starts with `user_`
- The script won't break anything - it only adds data
