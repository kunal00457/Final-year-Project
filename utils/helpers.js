// helpers.js
// Purpose: General helper utilities for tests and framework execution
// Layer: Utility

const fs = require('fs');
const path = require('path');

async function takeNamedScreenshot(page, name) {
  const folder = path.join(process.cwd(), 'test-results', 'screenshots');
  if (!fs.existsSync(folder)) {
    fs.mkdirSync(folder, { recursive: true });
  }
  const timestamp = generateTimestamp();
  const filePath = path.join(folder, `${name}-${timestamp}.png`);
  await page.screenshot({ path: filePath, fullPage: true });
  return filePath;
}

async function waitForNetworkIdle(page) {
  try {
    await page.waitForLoadState('networkidle', { timeout: 20000 });
  } catch (error) {
    return;
  }
}

async function scrollPageToBottom(page) {
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await page.waitForTimeout(1000);
}

async function clearCookies(context) {
  await context.clearCookies();
  await context.clearPermissions();
  console.log('Cookies and permissions cleared');
}

async function reloadPage(page) {
  await page.reload({ waitUntil: 'domcontentloaded' });
}

function formatCurrency(amount) {
  const numeric = Number(amount.toString().replace(/[^0-9.-]+/g, ''));
  return `$${numeric.toFixed(2)}`;
}

function extractPrice(priceString) {
  const numeric = Number(priceString.replace(/[$,\s]/g, ''));
  if (Number.isNaN(numeric)) {
    return 0;
  }
  return numeric;
}

function generateTimestamp() {
  const now = new Date();
  return now.toISOString().replace(/[:.]/g, '-');
}

async function retryAction(fn, retries, delay) {
  let lastError;
  for (let attempt = 1; attempt <= retries; attempt += 1) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;
      await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }
  throw lastError;
}

function isValidEmail(email) {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regex.test(email);
}

module.exports = {
  takeNamedScreenshot,
  waitForNetworkIdle,
  scrollPageToBottom,
  clearCookies,
  reloadPage,
  formatCurrency,
  extractPrice,
  generateTimestamp,
  retryAction,
  isValidEmail
};
