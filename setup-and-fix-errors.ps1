#!/usr/bin/env pwsh
# setup-and-fix-errors.ps1
# Purpose: Automated setup and error-solving script for Playwright Etsy Test Framework
# Fixes all common errors before running tests

Write-Host "===============================================" -ForegroundColor Cyan
Write-Host "Playwright Etsy Framework - Setup & Error Fix" -ForegroundColor Cyan
Write-Host "===============================================" -ForegroundColor Cyan
Write-Host ""

# 1. CHECK NODE & NPM
Write-Host "[1] Checking Node.js and npm installation..." -ForegroundColor Yellow
$nodeCheck = node --version 2>$null
$npmCheck = npm --version 2>$null

if ($null -eq $nodeCheck -or $null -eq $npmCheck) {
    Write-Host "ERROR: Node.js or npm not found!" -ForegroundColor Red
    Write-Host "Please install Node.js from: https://nodejs.org/" -ForegroundColor Red
    exit 1
}
Write-Host "✓ Node.js: $nodeCheck" -ForegroundColor Green
Write-Host "✓ npm: $npmCheck" -ForegroundColor Green
Write-Host ""

# 2. CHECK .ENV FILE
Write-Host "[2] Checking .env file..." -ForegroundColor Yellow
if (!(Test-Path ".env")) {
    Write-Host "ERROR: .env file not found!" -ForegroundColor Red
    exit 1
}
Write-Host "✓ .env file exists" -ForegroundColor Green

$envContent = Get-Content ".env"
$requiredVars = @("BASE_URL", "TEST_EMAIL", "TEST_PASSWORD", "HEADLESS")
$missingVars = @()

foreach ($var in $requiredVars) {
    if ($envContent -notmatch "$var=") {
        $missingVars += $var
    }
}

if ($missingVars.Count -gt 0) {
    Write-Host "WARNING: Missing env variables: $($missingVars -join ', ')" -ForegroundColor Yellow
}
else {
    Write-Host "✓ All required environment variables present" -ForegroundColor Green
}
Write-Host ""

# 3. CREATE REQUIRED DIRECTORIES
Write-Host "[3] Creating required directories..." -ForegroundColor Yellow
$requiredDirs = @(
    "test-results",
    "test-results/screenshots",
    "test-results/videos",
    "test-results/traces",
    "playwright-report",
    "allure-results"
)

foreach ($dir in $requiredDirs) {
    if (!(Test-Path $dir)) {
        New-Item -ItemType Directory -Path $dir -Force | Out-Null
        Write-Host "✓ Created: $dir" -ForegroundColor Green
    }
    else {
        Write-Host "✓ Exists: $dir" -ForegroundColor Green
    }
}
Write-Host ""

# 4. CHECK PACKAGE.JSON
Write-Host "[4] Checking package.json..." -ForegroundColor Yellow
if (!(Test-Path "package.json")) {
    Write-Host "ERROR: package.json not found!" -ForegroundColor Red
    exit 1
}
Write-Host "✓ package.json exists" -ForegroundColor Green
Write-Host ""

# 5. INSTALL DEPENDENCIES
Write-Host "[5] Installing npm dependencies..." -ForegroundColor Yellow
if (!(Test-Path "node_modules")) {
    Write-Host "Installing packages (this may take a few minutes)..." -ForegroundColor Cyan
    npm install
    if ($LASTEXITCODE -ne 0) {
        Write-Host "ERROR: npm install failed!" -ForegroundColor Red
        exit 1
    }
    Write-Host "✓ Dependencies installed successfully" -ForegroundColor Green
}
else {
    Write-Host "✓ node_modules already exists" -ForegroundColor Green
    Write-Host "Run 'npm install' if you want to update packages" -ForegroundColor Gray
}
Write-Host ""

# 6. CHECK PLAYWRIGHT BROWSERS
Write-Host "[6] Installing Playwright browsers..." -ForegroundColor Yellow
npx playwright install
if ($LASTEXITCODE -ne 0) {
    Write-Host "ERROR: Playwright browser installation failed!" -ForegroundColor Red
    exit 1
}
Write-Host "✓ Playwright browsers installed" -ForegroundColor Green
Write-Host ""

# 7. VERIFY CRITICAL FILES
Write-Host "[7] Verifying critical files..." -ForegroundColor Yellow
$criticalFiles = @(
    "playwright.config.js",
    "mcp.json",
    "utils/keywords.js",
    "fixtures/pageFixtures.js",
    "pages/BasePage.js"
)

$missingFiles = @()
foreach ($file in $criticalFiles) {
    if (!(Test-Path $file)) {
        $missingFiles += $file
    }
    else {
        Write-Host "✓ Found: $file" -ForegroundColor Green
    }
}

if ($missingFiles.Count -gt 0) {
    Write-Host "ERROR: Missing files: $($missingFiles -join ', ')" -ForegroundColor Red
    exit 1
}
Write-Host ""

# 8. VERIFY TEST STRUCTURE
Write-Host "[8] Verifying test structure..." -ForegroundColor Yellow
$testFiles = @(
    "tests/01_registration.spec.js",
    "tests/02_login.spec.js",
    "tests/03_products.spec.js"
)

foreach ($file in $testFiles) {
    if (Test-Path $file) {
        Write-Host "✓ Found: $file" -ForegroundColor Green
    }
}
Write-Host ""

# 9. VERIFY TEST DATA
Write-Host "[9] Verifying test data..." -ForegroundColor Yellow
$testDataFiles = @(
    "test-data/users.json",
    "test-data/searchTerms.json"
)

foreach ($file in $testDataFiles) {
    if (Test-Path $file) {
        Write-Host "✓ Found: $file" -ForegroundColor Green
    }
    else {
        Write-Host "⚠ Missing: $file (optional)" -ForegroundColor Yellow
    }
}
Write-Host ""

# 10. CLEAN UP OLD TEST RESULTS (Optional)
Write-Host "[10] Clean up options:" -ForegroundColor Yellow
Write-Host "Run 'npm run clean' to delete old test results" -ForegroundColor Gray
Write-Host ""

# SUMMARY
Write-Host "===============================================" -ForegroundColor Green
Write-Host "Setup Complete! ✓" -ForegroundColor Green
Write-Host "===============================================" -ForegroundColor Green
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Cyan
Write-Host "1. npm test                    # Run all tests" -ForegroundColor White
Write-Host "2. npm run test:smoke          # Run smoke tests" -ForegroundColor White
Write-Host "3. npm run test:headed         # Run with browser visible" -ForegroundColor White
Write-Host "4. npm run test:report         # Generate Allure report" -ForegroundColor White
Write-Host ""
