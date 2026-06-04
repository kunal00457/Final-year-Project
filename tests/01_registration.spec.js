// 01_registration.spec.js
// Purpose: Registration feature tests using POM, DDT, and KDT
// Layer: Test

require('dotenv').config();
const { test, expect } = require('../fixtures/pageFixtures');
const RegisterPage = require('../pages/RegisterPage');
const { doNavigate, doClickElement, doVerifyVisible, doVerifyTitle, doVerifyURL, doTakeScreenshot } = require('../utils/keywords');
const testData = require('../utils/testData');
const users = require('../test-data/users.json');

let registerPage;

test.describe('Registration feature tests for Etsy', () => {
  test.beforeEach(async ({ page, homePage }) => {
    registerPage = new RegisterPage(page);
    await homePage.dismissCookieBanner();
    await page.waitForLoadState('load');
  });

  test.afterEach(async ({ page }, testInfo) => {
    if (testInfo.status !== 'passed') {
      await doTakeScreenshot(page, `01_registration_${testInfo.title.replace(/\s+/g, '_')}`);
    }
  });

  test('TC001 @smoke — Valid registration shows success', async ({ page }) => {
    const user = testData.generateUser();
    await test.step('Navigate to register page using doNavigate keyword', async () => {
      await doNavigate(page, '/signup');
    });
    await test.step('Fill first name using registerPage.fillFirstName()', async () => {
      await registerPage.fillFirstName(user.firstName);
    });
    await test.step('Fill email using registerPage.fillEmail()', async () => {
      await registerPage.fillEmail(user.email);
    });
    await test.step('Fill password using registerPage.fillPassword()', async () => {
      await registerPage.fillPassword(user.password);
    });
    await test.step('Click register using doClickElement keyword', async () => {
      await doClickElement(page, registerPage.registerButton, 'Register button');
    });
    await test.step('Assert isRegistrationSuccessful() returns true', async () => {
      expect(await registerPage.isRegistrationSuccessful()).toBe(true);
    });
  });

  test('TC002 @regression — Duplicate email shows error', async ({ page }) => {
    const existingEmail = users.invalidUsers[1].email;
    await test.step('Navigate to register page', async () => {
      await doNavigate(page, '/signup');
    });
    await test.step('Use known existing email from users.json', async () => {
      await registerPage.fillFirstName('Existing');
      await registerPage.fillEmail(existingEmail);
      await registerPage.fillPassword('Auto@Test123');
    });
    await test.step('Submit form', async () => {
      await doClickElement(page, registerPage.registerButton, 'Register button');
    });
    await test.step('Assert getErrorMessage() is not empty', async () => {
      expect(await registerPage.getErrorMessage()).not.toBe('');
    });
    await test.step("Assert error text contains 'already' or 'registered'", async () => {
      const error = (await registerPage.getErrorMessage()).toLowerCase();
      expect(error.includes('already') || error.includes('registered')).toBe(true);
    });
  });

  test('TC003 @regression — Invalid email format blocked', async ({ page }) => {
    await test.step('Navigate to register page', async () => {
      await doNavigate(page, '/signup');
    });
    await test.step('Generate invalid email using testData.generateInvalidEmail()', async () => {
      await registerPage.fillFirstName('Test');
      await registerPage.fillEmail(testData.generateInvalidEmail());
      await registerPage.fillPassword('Auto@Test123');
    });
    await test.step('Submit form', async () => {
      await doClickElement(page, registerPage.registerButton, 'Register button');
    });
    await test.step('Assert error visible using doVerifyVisible keyword', async () => {
      await doVerifyVisible(page, registerPage.errorMessage, 'registration error');
    });
    await test.step('Assert error message mentions email format', async () => {
      const errorText = (await registerPage.getErrorMessage()).toLowerCase();
      expect(errorText.includes('email')).toBe(true);
    });
  });

  test('TC004 @regression — Blank email field shows required error', async ({ page }) => {
    await test.step('Navigate to register page', async () => {
      await doNavigate(page, '/signup');
    });
    await test.step('Fill first name and password only', async () => {
      await registerPage.fillFirstName('Test');
      await registerPage.fillPassword('Auto@Test123');
    });
    await test.step('Leave email blank', async () => {
      await registerPage.fillEmail('');
    });
    await test.step('Submit form', async () => {
      await doClickElement(page, registerPage.registerButton, 'Register button');
    });
    await test.step('Assert error appears for email field', async () => {
      expect(await registerPage.getErrorMessage()).not.toBe('');
    });
    await test.step('Assert page still on register URL', async () => {
      await expect(page).toHaveURL(/signup/);
    });
  });

  test('TC005 @regression — Short password rejected', async ({ page }) => {
    await test.step('Navigate to register page', async () => {
      await doNavigate(page, '/signup');
    });
    await test.step('Generate short password using generateShortPassword()', async () => {
      await registerPage.fillFirstName('Test');
      await registerPage.fillEmail(`test+${Date.now()}@example.com`);
      await registerPage.fillPassword(testData.generateShortPassword());
    });
    await test.step('Submit form', async () => {
      await doClickElement(page, registerPage.registerButton, 'Register button');
    });
    await test.step('Assert error message visible', async () => {
      expect(await registerPage.getErrorMessage()).not.toBe('');
    });
    await test.step('Assert error references password length', async () => {
      const errorText = (await registerPage.getErrorMessage()).toLowerCase();
      expect(errorText.includes('password') || errorText.includes('length')).toBe(true);
    });
  });

  test('TC006 @regression — Blank first name shows required error', async ({ page }) => {
    await test.step('Navigate to register page', async () => {
      await doNavigate(page, '/signup');
    });
    await test.step('Leave first name blank', async () => {
      await registerPage.fillFirstName('');
      await registerPage.fillEmail(`test+${Date.now()}@example.com`);
      await registerPage.fillPassword('Auto@Test123');
    });
    await test.step('Submit form', async () => {
      await doClickElement(page, registerPage.registerButton, 'Register button');
    });
    await test.step('Assert validation error for first name shown', async () => {
      const errorText = (await registerPage.getAllErrors()).join(' ').toLowerCase();
      expect(errorText).toContain('name');
    });
    await test.step('Assert form not submitted', async () => {
      expect(await page.url()).toContain('/signup');
    });
  });

  test('TC007 @smoke — All form fields visible on register page', async ({ page }) => {
    await test.step('Navigate to register page', async () => {
      await doNavigate(page, '/signup');
    });
    await test.step('Assert firstNameInput is visible', async () => {
      await doVerifyVisible(page, registerPage.firstNameInput, 'first name input');
    });
    await test.step('Assert emailInput is visible', async () => {
      await doVerifyVisible(page, registerPage.emailInput, 'email input');
    });
    await test.step('Assert passwordInput is visible', async () => {
      await doVerifyVisible(page, registerPage.passwordInput, 'password input');
    });
    await test.step('Assert registerButton is visible', async () => {
      await doVerifyVisible(page, registerPage.registerButton, 'register button');
    });
    await test.step('Assert signInLink is visible', async () => {
      await doVerifyVisible(page, registerPage.signInLink, 'sign in link');
    });
  });

  test('TC008 @smoke — Register page title contains Etsy', async ({ page }) => {
    await test.step('Navigate to register page', async () => {
      await doNavigate(page, '/signup');
    });
    await test.step('Get page title using getTitle()', async () => {
      const title = await registerPage.getTitle();
      expect(title).toContain('Etsy');
    });
    await test.step("Verify URL contains 'register'", async () => {
      await doVerifyURL(page, 'signup');
    });
    await test.step('Take screenshot of register page', async () => {
      await doTakeScreenshot(page, '01_registration_register_page');
    });
  });
});
