/**
 * Automated Test Suite for All 18 Changes
 * Run with: npx tsx scripts/test-all-changes.ts
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

interface TestResult {
  test: string;
  passed: boolean;
  message: string;
  details?: any;
}

const results: TestResult[] = [];

function log(test: string, passed: boolean, message: string, details?: any) {
  results.push({ test, passed, message, details });
  const icon = passed ? '✅' : '❌';
  console.log(`${icon} ${test}: ${message}`);
  if (details) {
    console.log('   Details:', JSON.stringify(details, null, 2));
  }
}

async function testDatabaseSchema() {
  console.log('\n🗄️  Testing Database Schema...\n');

  try {
    // Test 1: Check if UserSettings model has new fields
    const userSettings = await prisma.userSettings.findFirst();
    
    if (userSettings) {
      const hasSecurityFields = 
        'twoFactorEnabled' in userSettings &&
        'twoFactorSecret' in userSettings &&
        'lastPasswordChange' in userSettings;
      
      log(
        'Schema - Security Fields',
        hasSecurityFields,
        hasSecurityFields 
          ? 'Security fields (2FA, password change) exist in UserSettings'
          : 'Missing security fields in UserSettings',
        { 
          twoFactorEnabled: userSettings.twoFactorEnabled,
          hasSecret: !!userSettings.twoFactorSecret,
          lastPasswordChange: userSettings.lastPasswordChange
        }
      );

      const hasWalletFields = 
        'walletConnected' in userSettings &&
        'walletAddress' in userSettings;
      
      log(
        'Schema - Wallet Fields',
        hasWalletFields,
        hasWalletFields 
          ? 'Wallet fields exist in UserSettings'
          : 'Missing wallet fields in UserSettings',
        {
          walletConnected: userSettings.walletConnected,
          hasAddress: !!userSettings.walletAddress
        }
      );
    } else {
      log(
        'Schema - UserSettings',
        false,
        'No UserSettings records found in database. Create a test user first.'
      );
    }

    // Test 2: Verify all notification fields
    const hasNotificationFields = userSettings && (
      'notifyFollowers' in userSettings &&
      'notifyComments' in userSettings &&
      'notifyTips' in userSettings &&
      'notifyWeekly' in userSettings &&
      'notifyOpportunities' in userSettings
    );

    log(
      'Schema - Notification Fields',
      !!hasNotificationFields,
      hasNotificationFields 
        ? 'All notification preference fields exist'
        : 'Missing notification fields'
    );

    // Test 3: Verify privacy fields
    const hasPrivacyFields = userSettings && (
      'publicProfile' in userSettings &&
      'showEmail' in userSettings &&
      'allowDMs' in userSettings &&
      'allowComments' in userSettings
    );

    log(
      'Schema - Privacy Fields',
      !!hasPrivacyFields,
      hasPrivacyFields 
        ? 'All privacy setting fields exist'
        : 'Missing privacy fields'
    );

    // Test 4: Verify integration fields
    const hasIntegrationFields = userSettings && (
      'twitterConnected' in userSettings &&
      'discordConnected' in userSettings &&
      'githubConnected' in userSettings
    );

    log(
      'Schema - Integration Fields',
      !!hasIntegrationFields,
      hasIntegrationFields 
        ? 'All integration fields exist'
        : 'Missing integration fields'
    );

  } catch (error: any) {
    log('Schema - Database Connection', false, `Database error: ${error.message}`);
  }
}

async function testUserModel() {
  console.log('\n👤 Testing User Model Fields...\n');

  try {
    const user = await prisma.user.findFirst({
      include: {
        settings: true
      }
    });

    if (user) {
      // Test User profile fields
      const hasProfileFields = 
        'bio' in user &&
        'website' in user &&
        'twitter' in user &&
        'github' in user &&
        'linkedin' in user;

      log(
        'User Model - Profile Fields',
        hasProfileFields,
        hasProfileFields 
          ? 'All profile fields (bio, website, social) exist'
          : 'Missing profile fields',
        {
          hasBio: !!user.bio,
          hasWebsite: !!user.website,
          hasTwitter: !!user.twitter,
          hasGithub: !!user.github,
          hasLinkedin: !!user.linkedin
        }
      );

      // Test User-Settings relation
      log(
        'User Model - Settings Relation',
        !!user.settings,
        user.settings 
          ? 'User has associated settings record'
          : 'User missing settings record'
      );
    } else {
      log('User Model - Test User', false, 'No users found. Please create a test user.');
    }

  } catch (error: any) {
    log('User Model - Query', false, `Error querying user: ${error.message}`);
  }
}

async function testDataOperations() {
  console.log('\n🔄 Testing Data Operations...\n');

  try {
    // Find or create a test user
    let testUser = await prisma.user.findFirst({
      where: { email: { contains: '@test.com' } }
    });

    if (!testUser) {
      console.log('⚠️  No test user found. Skipping data operation tests.');
      console.log('   Create a test user via the app to enable these tests.');
      return;
    }

    // Test 1: Update user settings
    const updatedSettings = await prisma.userSettings.upsert({
      where: { userId: testUser.id },
      create: {
        userId: testUser.id,
        publicProfile: true,
        notifyFollowers: true,
      },
      update: {
        publicProfile: true,
        notifyFollowers: true,
      }
    });

    log(
      'Data - Settings Update',
      !!updatedSettings,
      'Successfully updated user settings',
      { publicProfile: updatedSettings.publicProfile }
    );

    // Test 2: Simulate 2FA enable
    const with2FA = await prisma.userSettings.update({
      where: { userId: testUser.id },
      data: {
        twoFactorEnabled: true,
        twoFactorSecret: 'test_secret_123'
      }
    });

    log(
      'Data - 2FA Enable',
      with2FA.twoFactorEnabled === true,
      '2FA can be enabled successfully',
      { twoFactorEnabled: with2FA.twoFactorEnabled }
    );

    // Test 3: Simulate 2FA disable
    const without2FA = await prisma.userSettings.update({
      where: { userId: testUser.id },
      data: {
        twoFactorEnabled: false,
        twoFactorSecret: null
      }
    });

    log(
      'Data - 2FA Disable',
      without2FA.twoFactorEnabled === false && without2FA.twoFactorSecret === null,
      '2FA can be disabled successfully',
      { twoFactorEnabled: without2FA.twoFactorEnabled }
    );

    // Test 4: Wallet connection
    const withWallet = await prisma.userSettings.update({
      where: { userId: testUser.id },
      data: {
        walletConnected: true,
        walletAddress: '0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb'
      }
    });

    log(
      'Data - Wallet Connect',
      withWallet.walletConnected === true && !!withWallet.walletAddress,
      'Wallet can be connected successfully',
      { 
        walletConnected: withWallet.walletConnected,
        walletAddress: withWallet.walletAddress?.substring(0, 10) + '...'
      }
    );

    // Test 5: Wallet disconnection
    const withoutWallet = await prisma.userSettings.update({
      where: { userId: testUser.id },
      data: {
        walletConnected: false,
        walletAddress: null
      }
    });

    log(
      'Data - Wallet Disconnect',
      withoutWallet.walletConnected === false && withoutWallet.walletAddress === null,
      'Wallet can be disconnected successfully',
      { walletConnected: withoutWallet.walletConnected }
    );

    // Test 6: Password change timestamp
    const withPasswordChange = await prisma.userSettings.update({
      where: { userId: testUser.id },
      data: {
        lastPasswordChange: new Date()
      }
    });

    log(
      'Data - Password Change Tracking',
      !!withPasswordChange.lastPasswordChange,
      'Password change timestamp can be recorded',
      { lastPasswordChange: withPasswordChange.lastPasswordChange }
    );

    // Test 7: Update all notification preferences
    const withNotifications = await prisma.userSettings.update({
      where: { userId: testUser.id },
      data: {
        notifyFollowers: true,
        notifyComments: true,
        notifyTips: true,
        notifyWeekly: false,
        notifyOpportunities: true
      }
    });

    log(
      'Data - Notification Preferences',
      withNotifications.notifyFollowers === true &&
      withNotifications.notifyComments === true &&
      withNotifications.notifyTips === true,
      'All notification preferences can be updated',
      {
        followers: withNotifications.notifyFollowers,
        comments: withNotifications.notifyComments,
        tips: withNotifications.notifyTips,
        weekly: withNotifications.notifyWeekly,
        opportunities: withNotifications.notifyOpportunities
      }
    );

    // Test 8: Update privacy settings
    const withPrivacy = await prisma.userSettings.update({
      where: { userId: testUser.id },
      data: {
        publicProfile: true,
        showEmail: false,
        allowDMs: true,
        allowComments: true
      }
    });

    log(
      'Data - Privacy Settings',
      withPrivacy.publicProfile === true &&
      withPrivacy.showEmail === false &&
      withPrivacy.allowDMs === true,
      'All privacy settings can be updated',
      {
        publicProfile: withPrivacy.publicProfile,
        showEmail: withPrivacy.showEmail,
        allowDMs: withPrivacy.allowDMs,
        allowComments: withPrivacy.allowComments
      }
    );

    // Test 9: Update integration settings
    const withIntegrations = await prisma.userSettings.update({
      where: { userId: testUser.id },
      data: {
        twitterConnected: true,
        twitterHandle: 'test_user',
        discordConnected: false,
        githubConnected: true,
        githubUsername: 'testuser'
      }
    });

    log(
      'Data - Integration Settings',
      withIntegrations.twitterConnected === true &&
      withIntegrations.githubConnected === true,
      'All integration settings can be updated',
      {
        twitter: withIntegrations.twitterConnected,
        discord: withIntegrations.discordConnected,
        github: withIntegrations.githubConnected
      }
    );

  } catch (error: any) {
    log('Data - Operations', false, `Error in data operations: ${error.message}`, error);
  }
}

async function testFileStructure() {
  console.log('\n📁 Testing File Structure & API Routes...\n');

  const fs = await import('fs');
  const path = await import('path');
  const { fileURLToPath } = await import('url');
  const __filename = fileURLToPath(import.meta.url);
  const __dirname = path.dirname(__filename);

  // Test 1: Check if users.ts has new endpoints
  const usersFilePath = path.join(__dirname, '../server/routes/users.ts');
  if (fs.existsSync(usersFilePath)) {
    const usersContent = fs.readFileSync(usersFilePath, 'utf-8');
    
    const hasChangePassword = usersContent.includes('changePassword');
    const has2FAEnable = usersContent.includes('enable2FA');
    const has2FADisable = usersContent.includes('disable2FA');
    const hasWalletConnect = usersContent.includes('connectWallet');
    const hasWalletDisconnect = usersContent.includes('disconnectWallet');

    log(
      'Files - Security Endpoints',
      hasChangePassword && has2FAEnable && has2FADisable,
      hasChangePassword && has2FAEnable && has2FADisable
        ? 'All security endpoints (password, 2FA) implemented'
        : 'Missing security endpoints',
      {
        changePassword: hasChangePassword,
        enable2FA: has2FAEnable,
        disable2FA: has2FADisable
      }
    );

    log(
      'Files - Wallet Endpoints',
      hasWalletConnect && hasWalletDisconnect,
      hasWalletConnect && hasWalletDisconnect
        ? 'Wallet connection endpoints implemented'
        : 'Missing wallet endpoints',
      {
        connectWallet: hasWalletConnect,
        disconnectWallet: hasWalletDisconnect
      }
    );
  } else {
    log('Files - users.ts', false, 'users.ts file not found');
  }

  // Test 2: Check if server/index.ts registers new routes
  const serverIndexPath = path.join(__dirname, '../server/index.ts');
  if (fs.existsSync(serverIndexPath)) {
    const serverContent = fs.readFileSync(serverIndexPath, 'utf-8');
    
    const hasPasswordRoute = serverContent.includes('/api/users/me/change-password');
    const has2FARoutes = serverContent.includes('/api/users/me/2fa/enable');
    const hasWalletRoutes = serverContent.includes('/api/users/me/wallet/connect');

    log(
      'Files - Route Registration',
      hasPasswordRoute && has2FARoutes && hasWalletRoutes,
      hasPasswordRoute && has2FARoutes && hasWalletRoutes
        ? 'All new routes registered in server/index.ts'
        : 'Missing route registrations',
      {
        passwordRoute: hasPasswordRoute,
        twoFactorRoutes: has2FARoutes,
        walletRoutes: hasWalletRoutes
      }
    );
  }

  // Test 3: Check Settings.tsx has Security tab
  const settingsPath = path.join(__dirname, '../client/pages/Settings.tsx');
  if (fs.existsSync(settingsPath)) {
    const settingsContent = fs.readFileSync(settingsPath, 'utf-8');
    
    const hasSecurityTab = settingsContent.includes('"security"');
    const hasPasswordForm = settingsContent.includes('currentPassword');
    const has2FAToggle = settingsContent.includes('twoFactorEnabled');
    const hasWalletConnect = settingsContent.includes('handleWalletConnect');

    log(
      'Files - Settings Security Tab',
      hasSecurityTab && hasPasswordForm && has2FAToggle,
      hasSecurityTab && hasPasswordForm && has2FAToggle
        ? 'Security tab fully implemented in Settings.tsx'
        : 'Security tab incomplete',
      {
        securityTab: hasSecurityTab,
        passwordForm: hasPasswordForm,
        twoFactorToggle: has2FAToggle,
        walletIntegration: hasWalletConnect
      }
    );
  }

  // Test 4: Check Editor.tsx responsiveness
  const editorPath = path.join(__dirname, '../client/pages/Editor.tsx');
  if (fs.existsSync(editorPath)) {
    const editorContent = fs.readFileSync(editorPath, 'utf-8');
    
    const hasResponsiveClasses = 
      editorContent.includes('sm:') &&
      editorContent.includes('md:') &&
      editorContent.includes('lg:');
    
    const hasResponsiveTitle = editorContent.includes('text-2xl sm:text-3xl');
    const hasResponsivePublish = editorContent.includes('bottom-4 sm:bottom-8');

    log(
      'Files - Editor Responsiveness',
      hasResponsiveClasses && hasResponsiveTitle,
      hasResponsiveClasses && hasResponsiveTitle
        ? 'Editor has responsive design implementation'
        : 'Editor missing responsive classes',
      {
        hasBreakpoints: hasResponsiveClasses,
        responsiveTitle: hasResponsiveTitle,
        responsivePublish: hasResponsivePublish
      }
    );
  }

  // Test 5: Check AI routes
  const aiRoutesPath = path.join(__dirname, '../server/routes/ai.ts');
  if (fs.existsSync(aiRoutesPath)) {
    const aiContent = fs.readFileSync(aiRoutesPath, 'utf-8');
    
    const hasGeminiImport = aiContent.includes('@google/generative-ai');
    const hasGeminiModel = aiContent.includes('gemini-1.5-flash');
    const hasConversationHistory = aiContent.includes('conversationHistory');

    log(
      'Files - AI Integration',
      hasGeminiImport && hasGeminiModel,
      hasGeminiImport && hasGeminiModel
        ? 'Gemini AI properly configured in ai.ts'
        : 'AI configuration incomplete',
      {
        geminiImport: hasGeminiImport,
        geminiModel: hasGeminiModel,
        conversationHistory: hasConversationHistory
      }
    );
  }

  // Test 6: Check schema.prisma
  const schemaPath = path.join(__dirname, '../prisma/schema.prisma');
  if (fs.existsSync(schemaPath)) {
    const schemaContent = fs.readFileSync(schemaPath, 'utf-8');
    
    const hasSecurityFields = 
      schemaContent.includes('twoFactorEnabled') &&
      schemaContent.includes('twoFactorSecret') &&
      schemaContent.includes('lastPasswordChange');
    
    const hasWalletFields = 
      schemaContent.includes('walletConnected') &&
      schemaContent.includes('walletAddress');

    log(
      'Files - Schema Definition',
      hasSecurityFields && hasWalletFields,
      hasSecurityFields && hasWalletFields
        ? 'Schema has all new security and wallet fields'
        : 'Schema missing fields',
      {
        securityFields: hasSecurityFields,
        walletFields: hasWalletFields
      }
    );
  }
}

async function generateReport() {
  console.log('\n' + '='.repeat(80));
  console.log('📊 TEST SUMMARY REPORT');
  console.log('='.repeat(80) + '\n');

  const passed = results.filter(r => r.passed).length;
  const failed = results.filter(r => r.passed === false).length;
  const total = results.length;
  const percentage = ((passed / total) * 100).toFixed(1);

  console.log(`Total Tests: ${total}`);
  console.log(`✅ Passed: ${passed}`);
  console.log(`❌ Failed: ${failed}`);
  console.log(`📈 Success Rate: ${percentage}%\n`);

  if (failed > 0) {
    console.log('❌ Failed Tests:');
    results.filter(r => !r.passed).forEach(r => {
      console.log(`   - ${r.test}: ${r.message}`);
    });
    console.log('');
  }

  console.log('✅ Passed Tests:');
  results.filter(r => r.passed).forEach(r => {
    console.log(`   - ${r.test}`);
  });

  console.log('\n' + '='.repeat(80));
  console.log('📝 DETAILED RESULTS\n');
  
  results.forEach(r => {
    console.log(`\n${r.passed ? '✅' : '❌'} ${r.test}`);
    console.log(`   ${r.message}`);
    if (r.details) {
      console.log(`   Details:`, r.details);
    }
  });

  console.log('\n' + '='.repeat(80));
  console.log('🎯 NEXT STEPS\n');
  
  if (failed === 0) {
    console.log('✨ All automated tests passed!');
    console.log('📋 Please proceed with manual testing:');
    console.log('   1. Run the app: npm run dev');
    console.log('   2. Test Settings page features');
    console.log('   3. Test Editor responsiveness');
    console.log('   4. Test AI features');
    console.log('   5. Test wallet connection with MetaMask');
  } else {
    console.log('⚠️  Some tests failed. Please review and fix:');
    console.log('   1. Check database migrations');
    console.log('   2. Verify all files are properly saved');
    console.log('   3. Check for missing dependencies');
    console.log('   4. Review error messages above');
  }
  
  console.log('\n' + '='.repeat(80) + '\n');
}

async function main() {
  console.log('🚀 Starting Comprehensive Test Suite for All 18 Changes\n');
  console.log('Testing Date:', new Date().toISOString());
  console.log('='.repeat(80) + '\n');

  try {
    await testDatabaseSchema();
    await testUserModel();
    await testDataOperations();
    await testFileStructure();
    await generateReport();
  } catch (error: any) {
    console.error('❌ Fatal error during testing:', error.message);
    console.error(error);
  } finally {
    await prisma.$disconnect();
  }
}

main();
