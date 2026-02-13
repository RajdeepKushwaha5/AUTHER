# Comprehensive Test Plan - All 18 Changes

## Test Execution Date: November 12, 2025

This document provides a complete testing checklist for all 18 changes made across Settings Page and Editor Page implementations.

---

## ✅ Pre-Test Setup

### 1. Environment Check
- [ ] Server running: `npm run dev`
- [ ] Database connected and migrated
- [ ] Clerk authentication configured
- [ ] MetaMask extension installed in browser
- [ ] Gemini API key present in `.env`

### 2. User Setup
- [ ] Test user logged in
- [ ] User has UserSettings record in database
- [ ] User profile has basic information

---

## 📋 SETTINGS PAGE TESTS (Tasks 11-15)

### **Task 11: Account Settings** ✓

#### Test 11.1: Full Name Update
**Steps:**
1. Navigate to Settings → Account tab
2. Update "Full Name" field
3. Click "Save Changes"

**Expected:**
- ✅ Name updates in database
- ✅ Success toast notification appears
- ✅ Name reflects in header/profile

**Test Result:** [ PASS / FAIL ]
**Notes:** _______________________

---

#### Test 11.2: Bio Update with Character Counter
**Steps:**
1. Navigate to Settings → Account tab
2. Type in Bio field
3. Observe character counter (max 160)
4. Try exceeding 160 characters
5. Save changes

**Expected:**
- ✅ Counter shows "X/160"
- ✅ Cannot exceed 160 characters
- ✅ Bio saves successfully
- ✅ Displays correctly on profile

**Test Result:** [ PASS / FAIL ]
**Notes:** _______________________

---

#### Test 11.3: Website URL
**Steps:**
1. Add website URL (e.g., "https://example.com")
2. Save changes
3. View profile to verify link

**Expected:**
- ✅ URL saves correctly
- ✅ Link appears on profile
- ✅ Link is clickable

**Test Result:** [ PASS / FAIL ]
**Notes:** _______________________

---

#### Test 11.4: Social Links (Twitter, GitHub, LinkedIn)
**Steps:**
1. Add Twitter handle (without @)
2. Add GitHub username
3. Add LinkedIn URL
4. Save all changes

**Expected:**
- ✅ All social links save
- ✅ Links appear on profile
- ✅ Icons display correctly
- ✅ Links are clickable

**Test Result:** [ PASS / FAIL ]
**Notes:** _______________________

---

### **Task 12: Security Settings (NEW)** ✓

#### Test 12.1: Password Change
**Steps:**
1. Navigate to Settings → Security tab
2. Enter current password
3. Enter new password (min 8 chars)
4. Confirm new password
5. Click "Change Password"

**Expected:**
- ✅ Validation: both fields required
- ✅ Validation: passwords must match
- ✅ Validation: minimum 8 characters
- ✅ API call: POST /api/users/me/change-password
- ✅ Success message appears
- ✅ `lastPasswordChange` updated in database
- ✅ Form clears after success

**Test Result:** [ PASS / FAIL ]
**API Response:** _______________________
**Database Check:** `SELECT lastPasswordChange FROM "UserSettings" WHERE userId = '...'`
**Notes:** _______________________

---

#### Test 12.2: Enable Two-Factor Authentication
**Steps:**
1. Navigate to Settings → Security tab
2. Toggle "Enable Two-Factor Authentication" ON
3. Wait for response

**Expected:**
- ✅ API call: POST /api/users/me/2fa/enable
- ✅ Response includes `secret` and `qrCode`
- ✅ Success toast appears
- ✅ Toggle remains ON
- ✅ Database: `twoFactorEnabled = true`
- ✅ Database: `twoFactorSecret` is set

**Test Result:** [ PASS / FAIL ]
**API Response:** _______________________
**Database Check:** `SELECT twoFactorEnabled, twoFactorSecret FROM "UserSettings" WHERE userId = '...'`
**Notes:** _______________________

---

#### Test 12.3: Disable Two-Factor Authentication
**Steps:**
1. With 2FA enabled, toggle it OFF
2. Confirm action

**Expected:**
- ✅ API call: POST /api/users/me/2fa/disable
- ✅ Success message
- ✅ Toggle turns OFF
- ✅ Database: `twoFactorEnabled = false`
- ✅ Database: `twoFactorSecret = null`

**Test Result:** [ PASS / FAIL ]
**API Response:** _______________________
**Database Check:** `SELECT twoFactorEnabled, twoFactorSecret FROM "UserSettings" WHERE userId = '...'`
**Notes:** _______________________

---

#### Test 12.4: Active Sessions Display
**Steps:**
1. View Security tab
2. Observe "Active Sessions" section

**Expected:**
- ✅ Shows current device/browser
- ✅ Shows login time
- ✅ "Sign out all other sessions" button visible

**Test Result:** [ PASS / FAIL ]
**Notes:** _______________________

---

### **Task 13: Privacy Settings** ✓

#### Test 13.1: Public Profile Toggle
**Steps:**
1. Navigate to Settings → Privacy tab
2. Toggle "Public Profile" OFF then ON
3. Verify each toggle

**Expected:**
- ✅ API call: PATCH /api/users/me/settings
- ✅ Setting saves immediately
- ✅ Database: `publicProfile` updates
- ✅ Toast notification on change

**Test Result:** [ PASS / FAIL ]
**Database Check:** `SELECT publicProfile FROM "UserSettings" WHERE userId = '...'`
**Notes:** _______________________

---

#### Test 13.2: Show Email Toggle
**Steps:**
1. Toggle "Show Email on Profile"
2. Check profile page

**Expected:**
- ✅ Setting saves
- ✅ Email visibility changes on profile
- ✅ Database: `showEmail` updates

**Test Result:** [ PASS / FAIL ]
**Notes:** _______________________

---

#### Test 13.3: Allow Direct Messages
**Steps:**
1. Toggle "Allow Direct Messages"
2. Verify setting

**Expected:**
- ✅ Setting saves correctly
- ✅ Database: `allowDMs` updates

**Test Result:** [ PASS / FAIL ]
**Notes:** _______________________

---

#### Test 13.4: Allow Comments Toggle
**Steps:**
1. Toggle "Allow Comments on Stories"
2. Check story page

**Expected:**
- ✅ Setting saves
- ✅ Comment section visibility changes
- ✅ Database: `allowComments` updates

**Test Result:** [ PASS / FAIL ]
**Notes:** _______________________

---

#### Test 13.5: Blocked Users Management
**Steps:**
1. View "Blocked Users" section
2. Attempt to block/unblock user

**Expected:**
- ✅ UI displays blocked users list
- ✅ Block/unblock actions work
- ✅ Empty state shows when no blocked users

**Test Result:** [ PASS / FAIL ]
**Notes:** _______________________

---

### **Task 14: Notification Preferences** ✓

#### Test 14.1: Email Notifications - New Followers
**Steps:**
1. Navigate to Settings → Notifications
2. Toggle "New Followers"

**Expected:**
- ✅ Setting saves immediately
- ✅ Database: `notifyFollowers` updates
- ✅ No page reload required

**Test Result:** [ PASS / FAIL ]
**Database Check:** `SELECT notifyFollowers FROM "UserSettings" WHERE userId = '...'`
**Notes:** _______________________

---

#### Test 14.2: Story Comments Notifications
**Steps:**
1. Toggle "Story Comments"

**Expected:**
- ✅ Setting saves
- ✅ Database: `notifyComments` updates

**Test Result:** [ PASS / FAIL ]
**Notes:** _______________________

---

#### Test 14.3: Tips & Donations Notifications
**Steps:**
1. Toggle "Tips & Donations"

**Expected:**
- ✅ Setting saves
- ✅ Database: `notifyTips` updates

**Test Result:** [ PASS / FAIL ]
**Notes:** _______________________

---

#### Test 14.4: Weekly Digest
**Steps:**
1. Toggle "Weekly Digest"

**Expected:**
- ✅ Setting saves
- ✅ Database: `notifyWeekly` updates

**Test Result:** [ PASS / FAIL ]
**Notes:** _______________________

---

#### Test 14.5: New Opportunities
**Steps:**
1. Toggle "New Opportunities (challenges, collaborations)"

**Expected:**
- ✅ Setting saves
- ✅ Database: `notifyOpportunities` updates

**Test Result:** [ PASS / FAIL ]
**Notes:** _______________________

---

### **Task 15: Integrations** ✓

#### Test 15.1: MetaMask Wallet Connection
**Steps:**
1. Navigate to Settings → Integrations
2. Click "Connect" on MetaMask card
3. Approve connection in MetaMask popup
4. Observe wallet address display

**Expected:**
- ✅ MetaMask popup appears
- ✅ Account selection works
- ✅ API call: POST /api/users/me/wallet/connect
- ✅ Wallet address displayed (truncated format: 0x1234...5678)
- ✅ "Connect" button changes to "Disconnect"
- ✅ Database: `walletConnected = true`
- ✅ Database: `walletAddress` contains full address

**Test Result:** [ PASS / FAIL ]
**API Response:** _______________________
**Wallet Address:** _______________________
**Database Check:** `SELECT walletConnected, walletAddress FROM "UserSettings" WHERE userId = '...'`
**Notes:** _______________________

---

#### Test 15.2: MetaMask Wallet Disconnection
**Steps:**
1. With wallet connected, click "Disconnect"
2. Confirm action

**Expected:**
- ✅ API call: POST /api/users/me/wallet/disconnect
- ✅ Wallet address disappears
- ✅ Button changes back to "Connect"
- ✅ Database: `walletConnected = false`
- ✅ Database: `walletAddress = null`

**Test Result:** [ PASS / FAIL ]
**API Response:** _______________________
**Database Check:** `SELECT walletConnected, walletAddress FROM "UserSettings" WHERE userId = '...'`
**Notes:** _______________________

---

#### Test 15.3: Twitter Integration
**Steps:**
1. Click "Connect" on Twitter card
2. Follow OAuth flow (if implemented)

**Expected:**
- ✅ Connect button present
- ✅ Status indicator shows connected/disconnected
- ✅ Integration toggle works

**Test Result:** [ PASS / FAIL ]
**Notes:** _______________________

---

#### Test 15.4: Discord Integration
**Steps:**
1. Click "Connect" on Discord card
2. Follow OAuth flow (if implemented)

**Expected:**
- ✅ Connect button present
- ✅ Status indicator works
- ✅ Username displays when connected

**Test Result:** [ PASS / FAIL ]
**Notes:** _______________________

---

#### Test 15.5: GitHub Integration
**Steps:**
1. Click "Connect" on GitHub card
2. Follow OAuth flow (if implemented)

**Expected:**
- ✅ Connect button present
- ✅ Status badge updates
- ✅ GitHub username stored

**Test Result:** [ PASS / FAIL ]
**Notes:** _______________________

---

#### Test 15.6: Profile URL Copy
**Steps:**
1. Scroll to "Share Your Profile" section
2. Click "Copy Link" button

**Expected:**
- ✅ Profile URL displays correctly
- ✅ Copy button copies to clipboard
- ✅ Success toast appears ("Profile link copied!")
- ✅ URL format: `https://auther.app/@username`

**Test Result:** [ PASS / FAIL ]
**Notes:** _______________________

---

## 📝 EDITOR PAGE TESTS (Tasks 16-18)

### **Task 16: Responsive Design** ✓

#### Test 16.1: Mobile View (< 640px)
**Steps:**
1. Open Editor page
2. Resize browser to 375px width (iPhone SE)
3. Test all interactive elements

**Expected:**
- ✅ Title input: smaller font size (text-2xl)
- ✅ Meta info: stacked vertically (flex-col)
- ✅ Word count: separator hidden on mobile
- ✅ Badges: smaller text
- ✅ Textarea: adequate height (min-h-[400px])
- ✅ Metadata section: single column grid
- ✅ Publish button: centered at bottom
- ✅ AI Panel: hidden by default
- ✅ All touch targets: minimum 44px
- ✅ No horizontal scrolling

**Test Result:** [ PASS / FAIL ]
**Screenshot:** Attach mobile screenshot
**Notes:** _______________________

---

#### Test 16.2: Tablet View (640px - 1024px)
**Steps:**
1. Resize to 768px (iPad)
2. Test layout and interactions

**Expected:**
- ✅ Title input: medium font (text-3xl)
- ✅ Meta info: horizontal layout (flex-row)
- ✅ Metadata: 2-column grid
- ✅ Publish button: positioned right
- ✅ AI Panel: still hidden (shows at lg: 1024px)
- ✅ Comfortable spacing

**Test Result:** [ PASS / FAIL ]
**Screenshot:** Attach tablet screenshot
**Notes:** _______________________

---

#### Test 16.3: Desktop View (≥ 1024px)
**Steps:**
1. Resize to 1440px
2. Test full desktop experience

**Expected:**
- ✅ Title input: large font (text-h1)
- ✅ Full layout with AI panel visible
- ✅ Publish button: bottom right
- ✅ 2-column metadata grid
- ✅ Optimal reading width
- ✅ All features accessible

**Test Result:** [ PASS / FAIL ]
**Screenshot:** Attach desktop screenshot
**Notes:** _______________________

---

#### Test 16.4: Touch Device Testing
**Steps:**
1. Test on actual mobile device or touch simulator
2. Test all buttons, inputs, toggles

**Expected:**
- ✅ All buttons are touch-friendly (≥44px)
- ✅ No accidental clicks
- ✅ Smooth scrolling
- ✅ Keyboard appears correctly for inputs

**Test Result:** [ PASS / FAIL ]
**Device Tested:** _______________________
**Notes:** _______________________

---

#### Test 16.5: Orientation Changes
**Steps:**
1. Rotate device/simulate orientation change
2. Test portrait and landscape

**Expected:**
- ✅ Layout adapts smoothly
- ✅ No content cutoff
- ✅ Publish button remains accessible

**Test Result:** [ PASS / FAIL ]
**Notes:** _______________________

---

### **Task 17: AI Assist Feature (Gemini API)** ✓

#### Test 17.1: AI Panel Visibility
**Steps:**
1. Open Editor on desktop (≥1024px)
2. Locate AI panel on right side

**Expected:**
- ✅ AI panel visible on desktop
- ✅ Hidden on mobile/tablet
- ✅ Resizable (if implemented)
- ✅ "AI Writing Assistant" header visible

**Test Result:** [ PASS / FAIL ]
**Notes:** _______________________

---

#### Test 17.2: Generate Title
**Steps:**
1. Write some content in editor
2. Click "Generate Title" quick action
3. Wait for AI response

**Expected:**
- ✅ Loading state appears
- ✅ API call: POST /api/ai/chat
- ✅ Request includes content context
- ✅ AI suggests creative titles
- ✅ Response appears in chat
- ✅ Can copy suggestion

**Test Result:** [ PASS / FAIL ]
**API Request:**
```json
{
  "message": "Generate a title for this content: ...",
  "conversationHistory": [...]
}
```
**API Response:** _______________________
**Notes:** _______________________

---

#### Test 17.3: Expand Text
**Steps:**
1. Select/highlight text in editor
2. Click "Expand Text" button
3. Review AI suggestion

**Expected:**
- ✅ AI receives selected text
- ✅ Provides expanded version
- ✅ Maintains original tone
- ✅ Suggestion is actionable

**Test Result:** [ PASS / FAIL ]
**Original Text:** _______________________
**AI Expansion:** _______________________
**Notes:** _______________________

---

#### Test 17.4: Improve Style
**Steps:**
1. Click "Improve Style"
2. Submit sample text

**Expected:**
- ✅ AI analyzes text
- ✅ Provides style suggestions
- ✅ Explains improvements
- ✅ Response is helpful

**Test Result:** [ PASS / FAIL ]
**Notes:** _______________________

---

#### Test 17.5: Story Ideas
**Steps:**
1. Click "Story Ideas"
2. Optionally provide genre/theme

**Expected:**
- ✅ AI generates creative ideas
- ✅ Ideas are diverse
- ✅ Includes plot hooks
- ✅ Actionable suggestions

**Test Result:** [ PASS / FAIL ]
**Generated Ideas:** _______________________
**Notes:** _______________________

---

#### Test 17.6: Grammar Check
**Steps:**
1. Write text with intentional errors
2. Click "Grammar Check"
3. Review corrections

**Expected:**
- ✅ AI identifies errors
- ✅ Provides corrections
- ✅ Explains mistakes
- ✅ Helpful feedback

**Test Result:** [ PASS / FAIL ]
**Test Text:** _______________________
**Corrections:** _______________________
**Notes:** _______________________

---

#### Test 17.7: Custom Chat Message
**Steps:**
1. Type custom message in chat input
2. Send message
3. Receive AI response

**Expected:**
- ✅ Message sends successfully
- ✅ AI responds appropriately
- ✅ Conversation history maintained
- ✅ Copy button works on responses

**Test Result:** [ PASS / FAIL ]
**Conversation:**
- User: _______________________
- AI: _______________________
**Notes:** _______________________

---

#### Test 17.8: Error Handling
**Steps:**
1. Disconnect internet
2. Try sending AI message
3. Observe error handling

**Expected:**
- ✅ Error message displays
- ✅ Retry option available
- ✅ No app crash
- ✅ Graceful degradation

**Test Result:** [ PASS / FAIL ]
**Error Message:** _______________________
**Notes:** _______________________

---

#### Test 17.9: Gemini API Configuration
**Steps:**
1. Check `.env` file for GEMINI_API_KEY
2. Verify API route in `server/routes/ai.ts`
3. Test API key validity

**Expected:**
- ✅ GEMINI_API_KEY present in .env
- ✅ API key is valid
- ✅ Gemini model: "gemini-1.5-flash"
- ✅ System prompt configured correctly

**API Key Present:** [ YES / NO ]
**Model Configured:** [ YES / NO ]
**Test Result:** [ PASS / FAIL ]
**Notes:** _______________________

---

### **Task 18: Publish Button Styling** ✓

#### Test 18.1: Desktop Button Appearance
**Steps:**
1. View Editor on desktop
2. Observe publish button

**Expected:**
- ✅ Gradient background: red gradient
- ✅ Animated glow sweep visible
- ✅ Sparkle ping animations
- ✅ Text: "Publish Story" with icons
- ✅ Size: Large (px-10 py-5)
- ✅ Position: Bottom right
- ✅ Border radius: rounded-2xl

**Test Result:** [ PASS / FAIL ]
**Screenshot:** _______________________
**Notes:** _______________________

---

#### Test 18.2: Mobile Button Appearance
**Steps:**
1. View Editor on mobile
2. Observe publish button

**Expected:**
- ✅ Text: "Publish" (shorter)
- ✅ Smaller size (px-6 py-3)
- ✅ Position: Bottom center
- ✅ Centered using transform
- ✅ Same gradient and animations
- ✅ Smaller icons (w-4 h-4)
- ✅ Border radius: rounded-xl

**Test Result:** [ PASS / FAIL ]
**Screenshot:** _______________________
**Notes:** _______________________

---

#### Test 18.3: Hover Effects
**Steps:**
1. Hover over publish button
2. Observe transitions

**Expected:**
- ✅ Scale increases (1.05)
- ✅ Pulse ring appears
- ✅ Shadow enhances
- ✅ Smooth transition
- ✅ Cursor changes to pointer

**Test Result:** [ PASS / FAIL ]
**Notes:** _______________________

---

#### Test 18.4: Click Action
**Steps:**
1. Click publish button
2. Observe behavior

**Expected:**
- ✅ Opens publish modal
- ✅ Or navigates to publish flow
- ✅ Button remains functional
- ✅ No console errors

**Test Result:** [ PASS / FAIL ]
**Action Taken:** _______________________
**Notes:** _______________________

---

#### Test 18.5: Position with AI Panel
**Steps:**
1. Open Editor with AI panel visible
2. Verify button doesn't overlap panel

**Expected:**
- ✅ Button positioned correctly
- ✅ No overlap with AI panel
- ✅ Accessible on all screen sizes

**Test Result:** [ PASS / FAIL ]
**Notes:** _______________________

---

## 🗄️ DATABASE VERIFICATION TESTS

### Schema Verification
**Steps:**
1. Run: `npx prisma studio`
2. Navigate to UserSettings model
3. Verify new fields exist

**Expected Fields:**
- ✅ `twoFactorEnabled` (Boolean)
- ✅ `twoFactorSecret` (String, nullable)
- ✅ `lastPasswordChange` (DateTime, nullable)
- ✅ `walletConnected` (Boolean)
- ✅ `walletAddress` (String, nullable)

**Test Result:** [ PASS / FAIL ]
**Screenshot of Prisma Studio:** _______________________
**Notes:** _______________________

---

### Data Integrity Test
**Steps:**
1. Create test user
2. Update all settings
3. Verify data persists
4. Check foreign key relationships

**SQL Query:**
```sql
SELECT 
  u.username,
  us.twoFactorEnabled,
  us.walletConnected,
  us.publicProfile,
  us.notifyFollowers,
  us.lastPasswordChange
FROM "User" u
LEFT JOIN "UserSettings" us ON u.id = us."userId"
WHERE u.username = 'test_user';
```

**Test Result:** [ PASS / FAIL ]
**Query Output:** _______________________
**Notes:** _______________________

---

## 🔌 API ENDPOINT TESTS

### Automated API Testing
Run these curl commands or use Postman:

#### 1. Change Password
```bash
curl -X POST http://localhost:5000/api/users/me/change-password \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "currentPassword": "oldpass123",
    "newPassword": "newpass123"
  }'
```
**Expected Response:**
```json
{
  "success": true,
  "message": "Password changed successfully..."
}
```
**Test Result:** [ PASS / FAIL ]

---

#### 2. Enable 2FA
```bash
curl -X POST http://localhost:5000/api/users/me/2fa/enable \
  -H "Authorization: Bearer YOUR_TOKEN"
```
**Expected Response:**
```json
{
  "success": true,
  "secret": "...",
  "qrCode": "otpauth://...",
  "message": "2FA enabled successfully"
}
```
**Test Result:** [ PASS / FAIL ]

---

#### 3. Disable 2FA
```bash
curl -X POST http://localhost:5000/api/users/me/2fa/disable \
  -H "Authorization: Bearer YOUR_TOKEN"
```
**Expected Response:**
```json
{
  "success": true,
  "message": "2FA disabled successfully"
}
```
**Test Result:** [ PASS / FAIL ]

---

#### 4. Connect Wallet
```bash
curl -X POST http://localhost:5000/api/users/me/wallet/connect \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "walletAddress": "0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb"
  }'
```
**Expected Response:**
```json
{
  "success": true,
  "walletAddress": "0x742d35...",
  "message": "Wallet connected successfully"
}
```
**Test Result:** [ PASS / FAIL ]

---

#### 5. Disconnect Wallet
```bash
curl -X POST http://localhost:5000/api/users/me/wallet/disconnect \
  -H "Authorization: Bearer YOUR_TOKEN"
```
**Expected Response:**
```json
{
  "success": true,
  "message": "Wallet disconnected successfully"
}
```
**Test Result:** [ PASS / FAIL ]

---

#### 6. Get User Settings
```bash
curl -X GET http://localhost:5000/api/users/me/settings \
  -H "Authorization: Bearer YOUR_TOKEN"
```
**Expected Response:** Should include all settings
**Test Result:** [ PASS / FAIL ]

---

#### 7. Update Settings
```bash
curl -X PATCH http://localhost:5000/api/users/me/settings \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "publicProfile": true,
    "notifyFollowers": true
  }'
```
**Test Result:** [ PASS / FAIL ]

---

#### 8. AI Chat
```bash
curl -X POST http://localhost:5000/api/ai/chat \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "message": "Help me write a story about dragons",
    "conversationHistory": []
  }'
```
**Expected:** AI response from Gemini
**Test Result:** [ PASS / FAIL ]

---

## 🧪 INTEGRATION TESTS

### End-to-End User Flow
**Steps:**
1. New user signs up
2. Completes account setup
3. Configures security (password, 2FA)
4. Connects MetaMask wallet
5. Sets privacy preferences
6. Configures notifications
7. Creates a story in Editor
8. Uses AI assist
9. Publishes story

**Test Result:** [ PASS / FAIL ]
**Time Taken:** _______________________
**Issues Found:** _______________________

---

## 📊 PERFORMANCE TESTS

### Page Load Times
- Settings Page: _______ ms
- Editor Page: _______ ms
- AI Response Time: _______ ms

**Acceptable:** < 2000ms for pages, < 5000ms for AI

---

## ♿ ACCESSIBILITY TESTS

### Keyboard Navigation
- [ ] Can tab through all form fields
- [ ] Can toggle switches with keyboard
- [ ] Can submit forms with Enter
- [ ] Focus indicators visible

### Screen Reader
- [ ] Form labels read correctly
- [ ] Buttons have proper ARIA labels
- [ ] Toasts announced properly

---

## 🐛 KNOWN ISSUES & BUGS

List any issues found during testing:

1. **Issue:** _______________________
   **Severity:** [ CRITICAL / HIGH / MEDIUM / LOW ]
   **Steps to Reproduce:** _______________________
   **Expected:** _______________________
   **Actual:** _______________________

---

## ✅ FINAL TEST SUMMARY

### Overall Statistics
- **Total Tests:** 60+
- **Tests Passed:** ___ / 60
- **Tests Failed:** ___ / 60
- **Success Rate:** ____%

### Feature Completion
- [ ] Settings Page - Account (5/5 tests)
- [ ] Settings Page - Security (4/4 tests)
- [ ] Settings Page - Privacy (5/5 tests)
- [ ] Settings Page - Notifications (5/5 tests)
- [ ] Settings Page - Integrations (6/6 tests)
- [ ] Editor - Responsive (5/5 tests)
- [ ] Editor - AI Assist (9/9 tests)
- [ ] Editor - Publish Button (5/5 tests)
- [ ] Database Schema (2/2 tests)
- [ ] API Endpoints (8/8 tests)

### Sign-off
**Tester Name:** _______________________
**Date Completed:** _______________________
**Overall Status:** [ APPROVED / NEEDS FIXES ]

---

## 📝 NEXT STEPS

Based on test results:
1. Fix critical bugs
2. Address medium/low priority issues
3. Optimize performance bottlenecks
4. Update documentation
5. Deploy to staging
6. User acceptance testing

---

**END OF TEST PLAN**
