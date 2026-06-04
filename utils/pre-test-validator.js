// pre-test-validator.js
// Purpose: Pre-test validation to catch errors before running
// Run: npx node utils/pre-test-validator.js

const fs = require('fs');
const path = require('path');
require('dotenv').config();

console.log('\n=== PRE-TEST VALIDATION ===\n');

let errorCount = 0;
let warningCount = 0;

// 1. Check environment variables
console.log('[1] Checking environment variables...');
const requiredEnvVars = ['BASE_URL', 'TEST_EMAIL', 'TEST_PASSWORD'];

requiredEnvVars.forEach(varName => {
  if (!process.env[varName]) {
    console.error(`  ✗ MISSING: ${varName}`);
    errorCount++;
  } else {
    console.log(`  ✓ ${varName}: ${varName === 'BASE_URL' ? process.env[varName] : 'SET'}`);
  }
});

// 2. Check critical files
console.log('\n[2] Checking critical files...');
const criticalFiles = [
  'playwright.config.js',
  'mcp.json',
  'package.json',
  '.env',
  'fixtures/pageFixtures.js',
  'pages/BasePage.js',
  'utils/keywords.js'
];

criticalFiles.forEach(file => {
  if (fs.existsSync(file)) {
    console.log(`  ✓ ${file}`);
  } else {
    console.error(`  ✗ MISSING: ${file}`);
    errorCount++;
  }
});

// 3. Check page objects
console.log('\n[3] Checking page objects...');
const pagesDir = 'pages';
const requiredPages = [
  'HomePage.js',
  'LoginPage.js',
  'SearchPage.js',
  'ProductDetailPage.js',
  'CartPage.js'
];

if (fs.existsSync(pagesDir)) {
  requiredPages.forEach(page => {
    const pagePath = path.join(pagesDir, page);
    if (fs.existsSync(pagePath)) {
      console.log(`  ✓ ${page}`);
    } else {
      console.warn(`  ⚠ WARNING: ${page} not found`);
      warningCount++;
    }
  });
} else {
  console.error(`  ✗ MISSING: ${pagesDir} directory`);
  errorCount++;
}

// 4. Check test directories
console.log('\n[4] Checking test directories...');
const testDir = 'tests';
if (fs.existsSync(testDir)) {
  const testFiles = fs.readdirSync(testDir).filter(f => f.endsWith('.spec.js'));
  if (testFiles.length > 0) {
    console.log(`  ✓ Found ${testFiles.length} test file(s)`);
    testFiles.forEach(f => console.log(`    - ${f}`));
  } else {
    console.warn('  ⚠ WARNING: No .spec.js files found in tests/');
    warningCount++;
  }
} else {
  console.error(`  ✗ MISSING: ${testDir} directory`);
  errorCount++;
}

// 5. Check result directories
console.log('\n[5] Checking result directories...');
const resultDirs = [
  'test-results',
  'test-results/screenshots',
  'test-results/videos',
  'test-results/traces',
  'playwright-report',
  'allure-results'
];

resultDirs.forEach(dir => {
  if (!fs.existsSync(dir)) {
    try {
      // Create missing directories recursively
      fs.mkdirSync(dir, { recursive: true });
      console.log(`  ✓ Created: ${dir}`);
    } catch (error) {
      console.error(`  ✗ FAILED to create ${dir}: ${error.message}`);
      errorCount++;
    }
  } else {
    console.log(`  ✓ ${dir}`);
  }
});

// 6. Check test data
console.log('\n[6] Checking test data...');
const testDataDir = 'test-data';
if (fs.existsSync(testDataDir)) {
  const dataFiles = fs.readdirSync(testDataDir).filter(f => f.endsWith('.json'));
  console.log(`  ✓ Found ${dataFiles.length} data file(s)`);
  dataFiles.forEach(f => console.log(`    - ${f}`));
} else {
  console.warn(`  ⚠ WARNING: ${testDataDir} directory not found`);
  warningCount++;
}

// 7. Validate .env values
console.log('\n[7] Validating environment values...');
if (process.env.BASE_URL) {
  try {
    new URL(process.env.BASE_URL);
    console.log(`  ✓ BASE_URL is valid: ${process.env.BASE_URL}`);
  } catch (error) {
    console.error(`  ✗ INVALID BASE_URL: ${process.env.BASE_URL}`);
    errorCount++;
  }
}

if (process.env.TEST_EMAIL) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (emailRegex.test(process.env.TEST_EMAIL)) {
    console.log(`  ✓ TEST_EMAIL format is valid`);
  } else {
    console.error(`  ✗ INVALID TEST_EMAIL format`);
    errorCount++;
  }
}

if (process.env.TEST_PASSWORD) {
  if (process.env.TEST_PASSWORD.length >= 6) {
    console.log(`  ✓ TEST_PASSWORD is set`);
  } else {
    console.warn(`  ⚠ WARNING: TEST_PASSWORD is very short`);
    warningCount++;
  }
}

// 8. Check node_modules
console.log('\n[8] Checking dependencies...');
const nodeModules = 'node_modules';
if (fs.existsSync(nodeModules)) {
  console.log(`  ✓ node_modules exists`);
  const requiredModules = ['@playwright/test', 'dotenv'];
  requiredModules.forEach(module => {
    const modulePath = path.join(nodeModules, module);
    if (fs.existsSync(modulePath)) {
      console.log(`    ✓ ${module}`);
    } else {
      console.warn(`    ⚠ WARNING: ${module} not found (run npm install)`);
      warningCount++;
    }
  });
} else {
  console.error(`  ✗ node_modules not found (run npm install)`);
  errorCount++;
}

// Summary
console.log('\n=== VALIDATION SUMMARY ===');
console.log(`Errors: ${errorCount}`);
console.log(`Warnings: ${warningCount}`);

if (errorCount > 0) {
  console.error('\n❌ VALIDATION FAILED - Fix errors before running tests\n');
  process.exit(1);
} else if (warningCount > 0) {
  console.warn('\n⚠️  VALIDATION PASSED - But check warnings above\n');
  process.exit(0);
} else {
  console.log('\n✅ VALIDATION PASSED - Ready to run tests\n');
  process.exit(0);
}
