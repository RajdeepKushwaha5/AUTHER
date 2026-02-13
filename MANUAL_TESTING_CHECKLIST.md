# Manual Testing Checklist - Quick Version

## ✅ Automated Tests Completed: 13/14 Passed (92.9%)

### What Was Verified Automatically:
- ✅ Database schema has all security fields (2FA, password change tracking)
- ✅ Database schema has all wallet fields (walletConnected, walletAddress)
- ✅ All notification preference fields exist
- ✅ All privacy setting fields exist
- ✅ All integration fields exist
- ✅ User model has profile fields (bio, website, social links)
- ✅ Security endpoints implemented (password change, 2FA enable/disable)
- ✅ Wallet endpoints implemented (connect/disconnect)
- ✅ All routes registered in server
- ✅ Settings.tsx has Security tab with all features
- ✅ Editor.tsx has responsive design with breakpoints
- ✅ AI integration properly configured with Gemini
- ✅ Schema definition matches implementation

---

## 🧪 MANUAL TESTING REQUIRED

### 🎯 Priority 1: Core Features (Must Test)

#### 1. Settings - Security Tab ⏱️ 5 minutes
- [ ] Navigate to Settings → Security
- [ ] Test password change form (enter passwords, click submit)
- [ ] Toggle 2FA on and off
- [ ] Verify toast notifications appear

#### 2. Settings - Wallet Integration ⏱️ 3 minutes
- [ ] Navigate to Settings → Integrations
- [ ] Click "Connect" on MetaMask card
- [ ] Approve MetaMask popup
- [ ] Verify wallet address displays
- [ ] Click "Disconnect"
- [ ] Verify address disappears

#### 3. Editor - Responsive Design ⏱️ 5 minutes
- [ ] Open Editor page
- [ ] Resize browser to mobile (375px)
- [ ] Check title is smaller, layout stacks vertically
- [ ] Resize to tablet (768px)
- [ ] Resize to desktop (1440px)
- [ ] Verify publish button moves to center on mobile, right on desktop

#### 4. Editor - AI Assist ⏱️ 5 minutes
- [ ] On desktop, verify AI panel visible on right
- [ ] Click "Generate Title"
- [ ] Wait for AI response
- [ ] Click "Story Ideas"
- [ ] Type custom message in chat
- [ ] Verify responses appear

---

### 🎯 Priority 2: Settings Features (Quick Check)

#### 5. Account Settings ⏱️ 2 minutes
- [ ] Update bio (check 160 char limit)
- [ ] Add website URL
- [ ] Add Twitter handle
- [ ] Save changes

#### 6. Privacy Settings ⏱️ 1 minute
- [ ] Toggle "Public Profile"
- [ ] Toggle "Show Email"
- [ ] Toggle "Allow Comments"

#### 7. Notifications ⏱️ 1 minute
- [ ] Toggle 2-3 notification preferences
- [ ] Verify they save immediately

---

### 🎯 Priority 3: Visual & UX (Quick Check)

#### 8. Publish Button Animations ⏱️ 1 minute
- [ ] Hover over publish button
- [ ] Check for glow effect
- [ ] Check for scale animation
- [ ] Verify gradient visible

---

## 📊 Quick Test Results

| Feature | Status | Notes |
|---------|--------|-------|
| Security Tab | [ ] PASS / [ ] FAIL | _____________ |
| MetaMask Wallet | [ ] PASS / [ ] FAIL | _____________ |
| Editor Responsive | [ ] PASS / [ ] FAIL | _____________ |
| AI Assist | [ ] PASS / [ ] FAIL | _____________ |
| Account Settings | [ ] PASS / [ ] FAIL | _____________ |
| Privacy Settings | [ ] PASS / [ ] FAIL | _____________ |
| Notifications | [ ] PASS / [ ] FAIL | _____________ |
| Publish Button | [ ] PASS / [ ] FAIL | _____________ |

---

## 🚀 To Start Testing:

1. **Start the dev server:**
   ```bash
   npm run dev
   ```

2. **Open browser:**
   ```
   http://localhost:5173
   ```

3. **Login and navigate to:**
   - Settings page: `/settings`
   - Editor page: `/editor`

4. **Estimated total testing time: ~20 minutes**

---

## 🐛 Report Issues Here:

**Issue 1:**
- Feature: _______________
- Expected: _______________
- Actual: _______________

**Issue 2:**
- Feature: _______________
- Expected: _______________
- Actual: _______________

---

## ✅ Final Sign-off

- [ ] All critical features tested
- [ ] No blocking issues found
- [ ] Ready for deployment

**Tested by:** _______________
**Date:** _______________
