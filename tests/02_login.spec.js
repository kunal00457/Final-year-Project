// 02_login.spec.js
// Purpose: Login feature tests using POM, DDT, and KDT
// Layer: Test

require('dotenv').config();
const { test, expect } = require('../fixtures/pageFixtures');
const LoginPage = require('../pages/LoginPage');
const HomePage = require('../pages/HomePage');
const { doNavigate, doLogin, doLogout, doClickElement, doVerifyVisible, doVerifyTitle, doVerifyURL, doTakeScreenshot } = require('../utils/keywords');
const testData = require('../utils/testData');
const users = require('../test-data/users.json');

let loginPage;

test.describe('Login feature tests for Etsy', () => {
  test.beforeEach(async ({ page, homePage }) => {
    loginPage = new LoginPage(page);
    await homePage.dismissCookieBanner();
    await page.waitForLoadState('load');
  });

  test.afterEach(async ({ page }, testInfo) => {
    if (testInfo.status !== 'passed') {
      await doTakeScreenshot(page, `02_login_${testInfo.title.replace(/\s+/g, '_')}`);
    }
  });

  test('TC009 @smoke — Valid login redirects user home', async ({ page }) => {
    await test.step('Navigate to login page using doNavigate', async () => {
      await doNavigate(page, '/signin');
    });
    await test.step('Read credentials from process.env', async () => {
      expect(process.env.TEST_EMAIL).toBeDefined();
      expect(process.env.TEST_PASSWORD).toBeDefined();
    });
    await test.step('Call doLogin keyword with email and password', async () => {
      await doLogin(page, process.env.TEST_EMAIL, process.env.TEST_PASSWORD);
    });
    await test.step("Assert URL no longer contains 'signin'", async () => {
      expect(await page.url()).not.toContain('signin');
    });
    await test.step("Assert page title contains 'Etsy'", async () => {
      await doVerifyTitle(page, 'Etsy');
    });
  });

  test('TC010 @regression — Wrong password shows error', async ({ page }) => {
    await test.step('Navigate to login page', async () => {
      await doNavigate(page, '/signin');
    });
    await test.step('Read invalidUsers[1] from users.json', async () => {
      await loginPage.enterEmail(users.invalidUsers[1].email);
      await loginPage.enterPassword(users.invalidUsers[1].password);
    });
    await test.step('Click sign in using doClickElement', async () => {
      await doClickElement(page, loginPage.signInButton, 'Sign in button');
    });
    await test.step('Assert isErrorVisible() returns true', async () => {
      expect(await loginPage.isErrorVisible()).toBe(true);
    });
    await test.step('Assert error text not empty', async () => {
      expect(await loginPage.getErrorMessage()).not.toBe('');
    });
  });

  test('TC011 @regression — Unregistered email shows error', async ({ page }) => {
    const user = testData.generateUser();
    await test.step('Navigate to login page', async () => {
      await doNavigate(page, '/signin');
    });
    await test.step('Generate new email using generateUser()', async () => {
      await loginPage.enterEmail(user.email);
      await loginPage.enterPassword('Auto@Test123');
    });
    await test.step('Submit form', async () => {
      await doClickElement(page, loginPage.signInButton, 'Sign in button');
    });
    await test.step('Assert error message appears', async () => {
      expect(await loginPage.getErrorMessage()).not.toBe('');
    });
    await test.step('Assert still on login page', async () => {
      expect(await loginPage.isOnLoginPage()).toBe(true);
    });
  });

  test('TC012 @regression — Empty email field validation', async ({ page }) => {
    await test.step('Navigate to login page', async () => {
      await doNavigate(page, '/signin');
    });
    await test.step('Leave email input empty', async () => {
      await loginPage.enterEmail('');
      await loginPage.enterPassword('Auto@Test123');
    });
    await test.step('Click sign in', async () => {
      await doClickElement(page, loginPage.signInButton, 'Sign in button');
    });
    await test.step('Assert error or required field hint appears', async () => {
      expect(await loginPage.isErrorVisible()).toBe(true);
    });
    await test.step("Assert URL still contains signin", async () => {
      await doVerifyURL(page, 'signin');
    });
  });

  test('TC013 @regression — Empty password field validation', async ({ page }) => {
    await test.step('Navigate to login page', async () => {
      await doNavigate(page, '/signin');
    });
    await test.step('Enter valid email address', async () => {
      await loginPage.enterEmail(process.env.TEST_EMAIL || 'test@example.com');
      await loginPage.enterPassword('');
    });
    await test.step('Click sign in', async () => {
      await doClickElement(page, loginPage.signInButton, 'Sign in button');
    });
    await test.step('Assert error or validation appears', async () => {
      expect(await loginPage.isErrorVisible()).toBe(true);
    });
    await test.step('Assert page has not navigated away', async () => {
      expect(await loginPage.isOnLoginPage()).toBe(true);
    });
  });

  test('TC014 @regression — Both fields empty shows errors', async ({ page }) => {
    await test.step('Navigate to login page', async () => {
      await doNavigate(page, '/signin');
    });
    await test.step('Leave both email and password empty', async () => {
      await loginPage.enterEmail('');
      await loginPage.enterPassword('');
    });
    await test.step('Click sign in button', async () => {
      await doClickElement(page, loginPage.signInButton, 'Sign in button');
    });
    await test.step('Assert error visible using doVerifyVisible', async () => {
      await doVerifyVisible(page, loginPage.errorMessage, 'login error message');
    });
    await test.step('Assert error text is not empty', async () => {
      expect(await loginPage.getErrorMessage()).not.toBe('');
    });
    await test.step('Assert still on login page', async () => {
      expect(await loginPage.isOnLoginPage()).toBe(true);
    });
  });

  test('TC015 @regression — Logout clears user session', async ({ page }) => {
    await test.step('Log in using doLogin keyword', async () => {
      await doLogin(page, process.env.TEST_EMAIL, process.env.TEST_PASSWORD);
    });
    await test.step('Assert user is logged in', async () => {
      const homePage = new HomePage(page);
      expect(await homePage.isUserLoggedIn()).toBe(true);
    });
    await test.step('Call doLogout keyword', async () => {
      await doLogout(page);
    });
    await test.step('Navigate to home page', async () => {
      await doNavigate(page, '/');
    });
    await test.step('Assert signInLink is visible', async () => {
      const homePage = new HomePage(page);
      await doVerifyVisible(page, homePage.signInLink, 'Sign in link');
    });
    await test.step('Assert isUserLoggedIn() returns false', async () => {
      const homePage = new HomePage(page);
      expect(await homePage.isUserLoggedIn()).toBe(false);
    });
  });

  test('TC016 @smoke — Sign in page has all expected elements', async ({ page }) => {
    await test.step('Navigate to login page', async () => {
      await doNavigate(page, '/signin');
    });
    await test.step('Assert emailInput visible', async () => {
      await doVerifyVisible(page, loginPage.emailInput, 'email input');
    });
    await test.step('Assert passwordInput visible', async () => {
      await doVerifyVisible(page, loginPage.passwordInput, 'password input');
    });
    await test.step('Assert signInButton visible', async () => {
      await doVerifyVisible(page, loginPage.signInButton, 'sign in button');
    });
    await test.step('Assert forgotPasswordLink visible', async () => {
      await doVerifyVisible(page, loginPage.forgotPasswordLink, 'forgot password link');
    });
    await test.step('Assert registerLink visible', async () => {
      await doVerifyVisible(page, loginPage.registerLink, 'register link');
    });
    await test.step('Use doVerifyTitle to confirm page has Etsy', async () => {
      await doVerifyTitle(page, 'Etsy');
    });
  });
});
