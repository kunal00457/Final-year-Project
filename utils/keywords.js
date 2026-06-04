// keywords.js
// Purpose: Reusable keyword actions for Playwright tests
// Layer: KDT

const { expect } = require('@playwright/test');

async function doNavigate(page, path) {
  try {
    if (!process.env.BASE_URL) {
      throw new Error('BASE_URL environment variable not set in .env file');
    }
    const url = `${process.env.BASE_URL}${path}`;
    await page.goto(url, { waitUntil: 'domcontentloaded' });
    await page.waitForLoadState('domcontentloaded');
    console.log(`KEYWORD: Navigate to ${path}`);
  } catch (error) {
    console.error(`KEYWORD ERROR: Navigation failed - ${error.message}`);
    throw error;
  }
}

async function doSearch(page, keyword) {
  const searchInput = page.getByRole('searchbox');
  await searchInput.fill(keyword);
  await searchInput.press('Enter');
  await page.waitForLoadState('load');
  console.log(`KEYWORD: Search for ${keyword}`);
}

async function doLogin(page, email, password) {
  try {
    if (!email || !password) {
      throw new Error('Email and password are required');
    }
    if (!process.env.BASE_URL) {
      throw new Error('BASE_URL environment variable not set');
    }
    await page.goto(`${process.env.BASE_URL}/signin`, { waitUntil: 'domcontentloaded' });
    const emailInput = page.getByLabel(/email|username/i);
    const passwordInput = page.getByLabel(/password/i);
    const signInButton = page.getByRole('button', { name: /sign in/i });
    
    await emailInput.fill(email);
    await passwordInput.fill(password);
    await signInButton.click();
    await page.waitForLoadState('load');
    console.log(`KEYWORD: Login as ${email}`);
  } catch (error) {
    console.error(`KEYWORD ERROR: Login failed - ${error.message}`);
    throw error;
  }
}

async function doLogout(page) {
  const accountButton = page.getByRole('button', { name: /account|you/i }).first();
  const signOutLink = page.getByRole('link', { name: /sign out|log out/i }).first();
  if (await accountButton.isVisible().catch(() => false)) {
    await accountButton.click();
  }
  if (await signOutLink.isVisible().catch(() => false)) {
    await signOutLink.click();
  }
  await page.waitForLoadState('load');
  console.log('KEYWORD: Logout');
}

async function doAddToCart(page) {
  const addToCartButton = page.getByRole('button', { name: /add to cart|add to basket/i });
  await addToCartButton.waitFor({ state: 'visible', timeout: 10000 });
  await addToCartButton.click();
  await page.waitForLoadState('networkidle');
  console.log('KEYWORD: Add to cart');
}

async function doNavigateToCart(page) {
  const cartLink = page.getByRole('link', { name: /cart/i }).first();
  if (await cartLink.isVisible().catch(() => false)) {
    await cartLink.click();
  } else {
    await page.goto(`${process.env.BASE_URL}/cart`, { waitUntil: 'domcontentloaded' });
  }
  await page.waitForLoadState('load');
  console.log('KEYWORD: Navigate to cart');
}

async function doVerifyTitle(page, expectedText) {
  const title = await page.title();
  await expect(title).toContain(expectedText);
  console.log(`KEYWORD: Verify title contains ${expectedText}`);
}

async function doVerifyURL(page, expectedPattern) {
  const currentURL = page.url();
  await expect(currentURL).toContain(expectedPattern);
  console.log(`KEYWORD: Verify URL contains ${expectedPattern}`);
}

async function doFillForm(page, formData) {
  const keys = Object.keys(formData);
  for (const selector of keys) {
    const value = formData[selector];
    const locator = page.locator(selector);
    await locator.fill('');
    await locator.type(value);
  }
  console.log(`KEYWORD: Fill form with ${keys.join(', ')}`);
}

async function doClickElement(page, locator, description) {
  await locator.waitFor({ state: 'visible', timeout: 10000 });
  await locator.click();
  console.log(`KEYWORD: Click ${description}`);
}

async function doVerifyVisible(page, locator, description) {
  await expect(locator).toBeVisible();
  console.log(`KEYWORD: Verify ${description} is visible`);
}

async function doVerifyText(page, locator, expectedText) {
  await expect(locator).toContainText(expectedText);
  console.log(`KEYWORD: Verify text ${expectedText}`);
}

async function doScrollToBottom(page) {
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await page.waitForTimeout(1000);
  console.log('KEYWORD: Scroll to bottom');
}

async function doTakeScreenshot(page, name) {
  const date = new Date();
  const timestamp = date.toISOString().split('T')[0]; // YYYY-MM-DD
  const time = date.toISOString().split('T')[1].replace(/[:.]/g, '-').slice(0, -1); // HH-MM-SS
  const filename = `${timestamp}_${time}_${name}.png`;
  const path = `test-results/screenshots/${filename}`;
  
  try {
    await page.screenshot({ path, fullPage: true });
    console.log(`KEYWORD: Screenshot saved - ${filename}`);
  } catch (error) {
    console.error(`KEYWORD: Failed to take screenshot - ${error.message}`);
  }
}

async function doWaitForElement(page, locator, timeout = 10000) {
  await locator.waitFor({ state: 'visible', timeout });
  console.log('KEYWORD: Wait for element');
}

module.exports = {
  doNavigate,
  doSearch,
  doLogin,
  doLogout,
  doAddToCart,
  doNavigateToCart,
  doVerifyTitle,
  doVerifyURL,
  doFillForm,
  doClickElement,
  doVerifyVisible,
  doVerifyText,
  doScrollToBottom,
  doTakeScreenshot,
  doWaitForElement
};
