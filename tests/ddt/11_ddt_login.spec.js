// 11_ddt_login.spec.js
// Purpose: Data-driven login tests for Etsy using JSON array iteration
// Layer: Test

require('dotenv').config();
const { test, expect } = require('../../fixtures/pageFixtures');
const LoginPage = require('../../pages/LoginPage');
const { doNavigate, doClickElement, doLogin, doTakeScreenshot } = require('../../utils/keywords');
const users = require('../../test-data/users.json');

let loginPage;

test.describe('DDT login tests for Etsy', () => {
  test.beforeEach(async ({ page, homePage }) => {
    loginPage = new LoginPage(page);
    await homePage.dismissCookieBanner();
    await page.waitForLoadState('load');
  });

  test.afterEach(async ({ page }, testInfo) => {
    if (testInfo.status !== 'passed') {
      await doTakeScreenshot(page, `11_ddt_login_${testInfo.title.replace(/\s+/g, '_')}`);
    }
  });

  for (const entry of users.invalidUsers) {
    const testName = `DDT_LOGIN_${entry.scenario.replace(/\s+/g, '_')}`;
    test(`${testName} @regression`, async ({ page }) => {
      await test.step('Navigate to login page', async () => {
        await doNavigate(page, '/signin');
      });
      await test.step('Fill email from current data entry', async () => {
        await loginPage.enterEmail(entry.email);
      });
      await test.step('Fill password from current data entry', async () => {
        await loginPage.enterPassword(entry.password);
      });
      await test.step('Click sign in button', async () => {
        await doClickElement(page, loginPage.signInButton, 'Sign in button');
      });
      await test.step('Assert isErrorVisible() returns true OR assert still on login page', async () => {
        expect(await loginPage.isErrorVisible() || await loginPage.isOnLoginPage()).toBe(true);
      });
      await test.step('Log blocked scenario to console', async () => {
        console.log(`DDT: ${entry.scenario} correctly blocked`);
      });
    });
  }

  test('DDT_LOGIN_validCredentials @smoke', async ({ page }) => {
    await test.step('Navigate to login page using doNavigate', async () => {
      await doNavigate(page, '/signin');
    });
    await test.step('Read TEST_EMAIL and TEST_PASSWORD from process.env', async () => {
      expect(process.env.TEST_EMAIL).toBeDefined();
      expect(process.env.TEST_PASSWORD).toBeDefined();
    });
    await test.step('Call doLogin keyword', async () => {
      await doLogin(page, process.env.TEST_EMAIL, process.env.TEST_PASSWORD);
    });
    await test.step("Assert redirected away from signin page", async () => {
      expect(await page.url()).not.toContain('signin');
    });
    await test.step("Assert Etsy in page title", async () => {
      expect(await page.title()).toContain('Etsy');
    });
  });
});
