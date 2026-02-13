# 🧪 Creator Cards Testing Guide

## Quick Test (2 minutes)

### Step 1: Populate Your Account
If you haven't already, run:
```powershell
npx tsx scripts/find-clerk-id.ts
npx tsx scripts/populate-data.ts YOUR_CLERK_ID
```

This creates demo creators with real data.

### Step 2: View the Feed
1. Navigate to `/feed` page
2. Scroll down to the right sidebar
3. Find "Suggested Creators" section

### Step 3: Test Real-Time Follow
1. **Click "Follow"** on any creator
   - ✅ Button should immediately change to "Following"
   - ✅ UI should update instantly (optimistic update)
   - ✅ Check browser DevTools Network tab → POST request to `/api/social/follow/:username`

2. **Click "Following"** to unfollow
   - ✅ Button should change back to "Follow"
   - ✅ UI should update instantly

3. **Refresh the page**
   - ✅ Follow status should persist (button still shows correct state)

### Step 4: Test Card Click Navigation
1. **Click anywhere on a creator card** (except the Follow button)
   - ✅ Should navigate to `/@username` profile page
   - ✅ Should show that creator's full profile

2. **Click the Follow button**
   - ✅ Should NOT navigate (event.stopPropagation() works)
   - ✅ Should only toggle follow status

### Step 5: Test Real Analytics
1. Check the analytics shown on each card:
   - ✅ "X followers" should match actual follower count from database
   - ✅ "Y stories" should match published story count

2. Follow a creator → Check their profile
   - ✅ Their follower count should have increased by 1

---

## Detailed Testing

### Test Case 1: Loading State
**Steps:**
1. Open DevTools → Network tab
2. Set throttling to "Slow 3G"
3. Refresh `/feed` page

**Expected:**
- ✅ Should see 3 skeleton loaders in "Suggested Creators" section
- ✅ Skeleton should have pulsing animation
- ✅ After loading, real creator cards appear

**Actual:** ___________

---

### Test Case 2: Follow/Unfollow (Single Creator)
**Steps:**
1. Note current follower count: ___
2. Click "Follow" button
3. Check follower count

**Expected:**
- ✅ Button changes from "Follow" to "Following"
- ✅ Follower count increments by 1
- ✅ Change happens immediately (optimistic)
- ✅ Network request shows POST to `/api/social/follow/:username`

**Actual:** ___________

---

### Test Case 3: Follow Persistence
**Steps:**
1. Follow a creator
2. Refresh the page
3. Check the creator card

**Expected:**
- ✅ Button still shows "Following"
- ✅ Follower count is correct (not reset)

**Actual:** ___________

---

### Test Case 4: Navigation
**Steps:**
1. Click on creator card background (not button)
2. Check URL

**Expected:**
- ✅ URL changes to `/@username`
- ✅ Profile page loads
- ✅ Shows creator's bio, stories, followers

**Actual:** ___________

---

### Test Case 5: Multiple Follows
**Steps:**
1. Follow Creator A
2. Follow Creator B
3. Unfollow Creator A
4. Refresh page

**Expected:**
- ✅ Creator A shows "Follow" (not following)
- ✅ Creator B shows "Following"
- ✅ Both follower counts are accurate

**Actual:** ___________

---

### Test Case 6: Real Data Display
**Steps:**
1. Check creator card for "Alex Rivera" (from populate script)
2. Note: 2 followers, 3 stories

**Expected:**
- ✅ Name: "Alex Rivera"
- ✅ Username: "@alexrivera" or similar
- ✅ Followers: 2
- ✅ Stories: 3
- ✅ Avatar: Real image (not placeholder)

**Actual:** ___________

---

### Test Case 7: Error Handling
**Steps:**
1. Open DevTools → Network tab
2. Block all network requests (offline mode)
3. Click "Follow" button

**Expected:**
- ✅ Button shows loading state briefly
- ✅ On error, button reverts to "Follow"
- ✅ Error is logged in console
- ✅ User sees toast/notification (if implemented)

**Actual:** ___________

---

### Test Case 8: Empty State
**Steps:**
1. Delete all users except yourself from database
2. Refresh `/feed` page

**Expected:**
- ✅ Shows "No creators to suggest yet" message
- ✅ No error messages
- ✅ "Discover More Creators" button still works

**Actual:** ___________

---

## API Testing

### Test API Endpoint Directly

**Request:**
```bash
curl http://localhost:5000/api/users?limit=5&orderBy=followers \
  -H "Authorization: Bearer YOUR_CLERK_TOKEN"
```

**Expected Response:**
```json
[
  {
    "id": "clxxx123",
    "username": "alexrivera",
    "name": "Alex Rivera",
    "bio": "Award-winning storyteller...",
    "avatar": "https://images.unsplash.com/...",
    "followers": 2,
    "totalStories": 3,
    "verified": false,
    "isFollowing": false
  }
]
```

**Checklist:**
- ✅ Returns array of users
- ✅ Each user has all required fields
- ✅ `isFollowing` is boolean
- ✅ `followers` is number
- ✅ `totalStories` is number
- ✅ Excludes current user from results

---

## Performance Testing

### Measure Load Times

1. **Initial Page Load:**
   - Open DevTools → Performance tab
   - Record page load
   - Check time to display creators

   **Expected:** < 500ms after page load  
   **Actual:** _____ms

2. **Follow Action:**
   - Record interaction
   - Measure time from click to UI update

   **Expected:** < 100ms (optimistic update)  
   **Actual:** _____ms

3. **API Response Time:**
   - Check Network tab
   - Find `/api/users` request
   - Note response time

   **Expected:** < 200ms  
   **Actual:** _____ms

---

## Browser Compatibility

Test in different browsers:

| Browser | Follow Works | Navigation Works | Loading State | Notes |
|---------|-------------|------------------|---------------|-------|
| Chrome  | ✅ / ❌     | ✅ / ❌          | ✅ / ❌       |       |
| Firefox | ✅ / ❌     | ✅ / ❌          | ✅ / ❌       |       |
| Safari  | ✅ / ❌     | ✅ / ❌          | ✅ / ❌       |       |
| Edge    | ✅ / ❌     | ✅ / ❌          | ✅ / ❌       |       |

---

## Mobile Testing

Test on mobile devices/responsive mode:

| Device | Card Clickable | Follow Button Usable | Layout Correct |
|--------|---------------|---------------------|----------------|
| iPhone | ✅ / ❌       | ✅ / ❌             | ✅ / ❌        |
| Android| ✅ / ❌       | ✅ / ❌             | ✅ / ❌        |
| Tablet | ✅ / ❌       | ✅ / ❌             | ✅ / ❌        |

---

## Accessibility Testing

1. **Keyboard Navigation:**
   - Tab through creator cards
   - Press Enter on card → Should navigate
   - Tab to Follow button → Press Enter → Should follow

2. **Screen Reader:**
   - Cards should announce creator name
   - Follow button should announce state

3. **Color Contrast:**
   - Text should be readable
   - Follow button meets WCAG AA standards

---

## Known Issues / Edge Cases

### Issue 1: Current User in List
**Expected:** Current user should NOT appear in suggested creators  
**Test:** Check if you see your own profile in the list  
**Result:** ___________

### Issue 2: Duplicate Follows
**Expected:** Following multiple times should not create duplicates  
**Test:** Rapidly click Follow button 5 times  
**Result:** ___________

### Issue 3: Network Failure
**Expected:** Graceful error handling  
**Test:** Disconnect internet, try to follow  
**Result:** ___________

---

## Success Criteria

All tests should pass:
- ✅ Creators load from database (not static data)
- ✅ Follow buttons work in real-time
- ✅ Analytics are accurate
- ✅ Cards navigate to profiles
- ✅ Loading states display correctly
- ✅ Errors are handled gracefully

---

## Troubleshooting

### Problem: Creators not loading
**Solution:**
1. Check browser console for errors
2. Verify `/api/users` endpoint works
3. Ensure database has users with published posts
4. Run populate script to create demo data

### Problem: Follow button not working
**Solution:**
1. Check if `FollowButton` component is imported
2. Verify `/api/social/follow/:username` endpoint exists
3. Check browser console for errors
4. Ensure user is authenticated

### Problem: Navigation not working
**Solution:**
1. Verify `useNavigate` from react-router-dom is imported
2. Check if `onClick` handler is on card element
3. Ensure `stopPropagation` is on Follow button click

---

## Report Template

**Date:** ___________  
**Tester:** ___________  
**Browser:** ___________  
**Device:** ___________

**Test Results:**
- Loading State: ✅ / ❌
- Follow Functionality: ✅ / ❌
- Navigation: ✅ / ❌
- Real Analytics: ✅ / ❌
- Error Handling: ✅ / ❌

**Issues Found:**
1. ___________
2. ___________
3. ___________

**Overall Status:** ✅ PASS / ❌ FAIL

**Notes:**
___________
