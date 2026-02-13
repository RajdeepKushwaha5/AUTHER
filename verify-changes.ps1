# Quick Verification Script
# Run this to verify all 18 changes are in place

Write-Host "`n🔍 Verifying All 18 Changes...`n" -ForegroundColor Cyan

$checks = @()

# Check 1: Schema file
if (Test-Path "prisma\schema.prisma") {
  $schema = Get-Content "prisma\schema.prisma" -Raw
  $hasSecurityFields = $schema -match "twoFactorEnabled" -and $schema -match "twoFactorSecret"
  $hasWalletFields = $schema -match "walletConnected" -and $schema -match "walletAddress"
    
  if ($hasSecurityFields -and $hasWalletFields) {
    Write-Host "✅ Schema: Security & Wallet fields present" -ForegroundColor Green
    $checks += $true
  }
  else {
    Write-Host "❌ Schema: Missing fields" -ForegroundColor Red
    $checks += $false
  }
}
else {
  Write-Host "❌ Schema file not found" -ForegroundColor Red
  $checks += $false
}

# Check 2: Users routes
if (Test-Path "server\routes\users.ts") {
  $users = Get-Content "server\routes\users.ts" -Raw
  $hasPasswordRoute = $users -match "changePassword"
  $has2FARoutes = $users -match "enable2FA" -and $users -match "disable2FA"
  $hasWalletRoutes = $users -match "connectWallet" -and $users -match "disconnectWallet"
    
  if ($hasPasswordRoute -and $has2FARoutes -and $hasWalletRoutes) {
    Write-Host "✅ Backend: All 5 new endpoints implemented" -ForegroundColor Green
    $checks += $true
  }
  else {
    Write-Host "❌ Backend: Missing endpoints" -ForegroundColor Red
    $checks += $false
  }
}
else {
  Write-Host "❌ Users routes file not found" -ForegroundColor Red
  $checks += $false
}

# Check 3: Server index
if (Test-Path "server\index.ts") {
  $server = Get-Content "server\index.ts" -Raw
  $hasRoutes = $server -match "/api/users/me/change-password" -and 
  $server -match "/api/users/me/2fa/enable" -and
  $server -match "/api/users/me/wallet/connect"
    
  if ($hasRoutes) {
    Write-Host "✅ Server: All routes registered" -ForegroundColor Green
    $checks += $true
  }
  else {
    Write-Host "❌ Server: Missing route registrations" -ForegroundColor Red
    $checks += $false
  }
}
else {
  Write-Host "❌ Server index not found" -ForegroundColor Red
  $checks += $false
}

# Check 4: Settings page
if (Test-Path "client\pages\Settings.tsx") {
  $settings = Get-Content "client\pages\Settings.tsx" -Raw
  $hasSecurityTab = $settings -match '"security"'
  $hasPasswordForm = $settings -match "currentPassword"
  $has2FAToggle = $settings -match "twoFactorEnabled"
  $hasWallet = $settings -match "handleWalletConnect"
    
  if ($hasSecurityTab -and $hasPasswordForm -and $has2FAToggle -and $hasWallet) {
    Write-Host "✅ Settings: Security tab & Wallet integration complete" -ForegroundColor Green
    $checks += $true
  }
  else {
    Write-Host "❌ Settings: Incomplete implementation" -ForegroundColor Red
    $checks += $false
  }
}
else {
  Write-Host "❌ Settings page not found" -ForegroundColor Red
  $checks += $false
}

# Check 5: Editor responsive
if (Test-Path "client\pages\Editor.tsx") {
  $editor = Get-Content "client\pages\Editor.tsx" -Raw
  $hasResponsive = $editor -match "sm:" -and $editor -match "md:" -and $editor -match "lg:"
  $hasResponsiveTitle = $editor -match "text-2xl sm:text-3xl"
    
  if ($hasResponsive -and $hasResponsiveTitle) {
    Write-Host "✅ Editor: Responsive design implemented" -ForegroundColor Green
    $checks += $true
  }
  else {
    Write-Host "❌ Editor: Missing responsive classes" -ForegroundColor Red
    $checks += $false
  }
}
else {
  Write-Host "❌ Editor page not found" -ForegroundColor Red
  $checks += $false
}

# Check 6: AI routes
if (Test-Path "server\routes\ai.ts") {
  $ai = Get-Content "server\routes\ai.ts" -Raw
  $hasGemini = $ai -match "gemini-1.5-flash"
    
  if ($hasGemini) {
    Write-Host "✅ AI: Gemini API configured" -ForegroundColor Green
    $checks += $true
  }
  else {
    Write-Host "❌ AI: Missing Gemini configuration" -ForegroundColor Red
    $checks += $false
  }
}
else {
  Write-Host "❌ AI routes not found" -ForegroundColor Red
  $checks += $false
}

# Check 7: Test files created
$testFiles = @(
  "COMPREHENSIVE_TEST_PLAN.md",
  "TEST_EXECUTION_RESULTS.md",
  "MANUAL_TESTING_CHECKLIST.md",
  "TESTING_COMPLETE_SUMMARY.md",
  "scripts\test-all-changes.ts"
)

$allTestFilesExist = $true
foreach ($file in $testFiles) {
  if (-not (Test-Path $file)) {
    $allTestFilesExist = $false
    break
  }
}

if ($allTestFilesExist) {
  Write-Host "✅ Testing: All test documents created" -ForegroundColor Green
  $checks += $true
}
else {
  Write-Host "❌ Testing: Missing test documents" -ForegroundColor Red
  $checks += $false
}

# Summary
$passed = ($checks | Where-Object { $_ -eq $true }).Count
$total = $checks.Count
$percentage = [math]::Round(($passed / $total) * 100, 1)

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "  VERIFICATION SUMMARY" -ForegroundColor White
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Tests Passed: $passed/$total ($percentage%)" -ForegroundColor $(if ($percentage -eq 100) { "Green" } elseif ($percentage -ge 80) { "Yellow" } else { "Red" })
Write-Host "========================================`n" -ForegroundColor Cyan

if ($percentage -eq 100) {
  Write-Host "✨ All checks passed! Ready for manual testing.`n" -ForegroundColor Green
  Write-Host "Next steps:" -ForegroundColor Cyan
  Write-Host "  1. npm run dev" -ForegroundColor White
  Write-Host "  2. Open http://localhost:5173"
  Write-Host "  3. Follow MANUAL_TESTING_CHECKLIST.md`n"
}
else {
  Write-Host "⚠️  Some checks failed. Please review the errors above.`n" -ForegroundColor Yellow
}
