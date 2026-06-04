// 08_subscription.spec.js
// Purpose: Newsletter subscription tests using POM, DDT, and KDT
// Layer: Test

require('dotenv').config();
const { test, expect } = require('../fixtures/pageFixtures');
const HomePage = require('../pages/HomePage');
const { doNavigate, doScrollToBottom, doVerifyVisible, doTakeScreenshot } = require('../utils/keywords');
const testData = require('../utils/testData');

let homePage;

test.describe('Footer subscription tests for Etsy', () => {
  test.beforeEach(async ({ page, homePage: fixtureHomePage }) => {
    homePage = fixtureHomePage;
    await page.waitForLoadState('load');
  });

  test.afterEach(async ({ page }, testInfo) => {
    if (testInfo.status !== 'passed') {
      await doTakeScreenshot(page, `08_subscription_${testInfo.title.replace(/\s+/g, '_')}`);
    }
  });

  test('TC050 @regression — Valid email subscription accepted', async ({ page }) => {
    const user = testData.generateUser();
    await test.step('Navigate to home page', async () => {
      await doNavigate(page, '/');
    });
    await test.step('Generate unique email using generateUser()', async () => {
      expect(user.email).toContain('@');
    });
    await test.step('Call homePage.subscribeNewsletter(email)', async () => {
      await homePage.subscribeNewsletter(user.email);
    });
    await test.step('Assert no error message shown', async () => {
      expect(await page.locator('text=invalid|error|already subscribed').count()).toBe(0);
    });
    await test.step('Assert page does not crash', async () => {
      expect(await page.title()).toContain('Etsy');
    });
    await test.step('Take screenshot of footer after subscribe', async () => {
      await doTakeScreenshot(page, '08_subscription_footer');
    });
  });

  test('TC051 @regression — Invalid email shows validation error', async ({ page }) => {
    await test.step('Navigate to home page', async () => {
      await doNavigate(page, '/');
    });
    await test.step('Scroll to footer', async () => {
      await doScrollToBottom(page);
    });
    await test.step('Fill footerSubscribeInput with invalid email', async () => {
      await homePage.footerSubscribeInput.fill(testData.generateInvalidEmail());
    });
    await test.step('Click subscribe button', async () => {
      await homePage.footerSubscribeButton.click();
    });
    await test.step('Assert error or validation message visible', async () => {
      expect(await page.locator('text=invalid|error|please enter a valid email').count()).toBeGreaterThan(0);
    });
    await test.step('Assert subscription not accepted', async () => {
      expect(await page.locator('text=thank you|subscribed').count()).toBe(0);
    });
  });

  test('TC052 @regression — Empty email shows validation error', async ({ page }) => {
    await test.step('Navigate to home page', async () => {
      await doNavigate(page, '/');
    });
    await test.step('Scroll to footer', async () => {
      await doScrollToBottom(page);
    });
    await test.step('Leave footerSubscribeInput empty', async () => {
      await homePage.footerSubscribeInput.fill('');
    });
    await test.step('Click subscribe button', async () => {
      await homePage.footerSubscribeButton.click();
    });
    await test.step('Assert some error or hint appears', async () => {
      expect(await page.locator('text=required|enter your email|invalid').count()).toBeGreaterThan(0);
    });
    await test.step('Assert still on home page', async () => {
      expect(await page.url()).toContain('etsy.com');
    });
  });

  test('TC053 @smoke — Subscription input visible in footer', async ({ page }) => {
    await test.step('Navigate to home page', async () => {
      await doNavigate(page, '/');
    });
    await test.step('Scroll to bottom using doScrollToBottom keyword', async () => {
      await doScrollToBottom(page);
    });
    await test.step('Assert footerSubscribeInput is visible', async () => {
      await doVerifyVisible(page, homePage.footerSubscribeInput, 'footer subscribe input');
    });
    await test.step('Assert footerSubscribeButton is visible', async () => {
      await doVerifyVisible(page, homePage.footerSubscribeButton, 'footer subscribe button');
    });
    await test.step('Use doVerifyVisible keyword for both', async () => {
      await doVerifyVisible(page, homePage.footerSubscribeInput, 'footer subscribe input');
      await doVerifyVisible(page, homePage.footerSubscribeButton, 'footer subscribe button');
    });
    await test.step('Take screenshot of footer', async () => {
      await doTakeScreenshot(page, '08_subscription_footer_visible');
    });
  });
});
