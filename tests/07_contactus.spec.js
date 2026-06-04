// 07_contactus.spec.js
// Purpose: Contact page tests using DDT, POM, and KDT
// Layer: Test

require('dotenv').config();
const { test, expect } = require('../fixtures/pageFixtures');
const ContactPage = require('../pages/ContactPage');
const { doNavigate, doVerifyVisible, doTakeScreenshot } = require('../utils/keywords');
const contactData = require('../test-data/contactForm.json');

let contactPage;

test.describe('Contact and help page tests for Etsy', () => {
  test.beforeEach(async ({ page, homePage }) => {
    contactPage = new ContactPage(page);
    await homePage.dismissCookieBanner();
    await page.waitForLoadState('load');
  });

  test.afterEach(async ({ page }, testInfo) => {
    if (testInfo.status !== 'passed') {
      await doTakeScreenshot(page, `07_contactus_${testInfo.title.replace(/\s+/g, '_')}`);
    }
  });

  test('TC045 @smoke — Contact/help page loads successfully', async ({ page }) => {
    await test.step('Call doNavigate to /help or contact URL', async () => {
      await doNavigate(page, '/help/contact');
    });
    await test.step('Wait for page to load', async () => {
      await page.waitForLoadState('load');
    });
    await test.step("Assert page title contains 'Etsy'", async () => {
      expect(await page.title()).toContain('Etsy');
    });
    await test.step('Assert URL reachable', async () => {
      expect(await page.url()).toContain('etsy.com');
    });
    await test.step('Assert no error page shown', async () => {
      expect(await page.locator('text=404').count()).toBe(0);
    });
  });

  test('TC046 @regression — Empty message field shows error', async ({ page }) => {
    await test.step('Navigate to contact page', async () => {
      await doNavigate(page, '/help/contact');
    });
    await test.step('Read invalidSubmissions[1] from contactForm.json', async () => {
      expect(contactData.invalidSubmissions[1].scenario).toBe('empty message');
    });
    await test.step('Fill name and email, leave message empty', async () => {
      await contactPage.fillContactForm(contactData.invalidSubmissions[1].name, contactData.invalidSubmissions[1].email, '');
    });
    await test.step('Call submitForm()', async () => {
      await contactPage.submitForm();
    });
    await test.step('Assert getMessageError() not empty', async () => {
      expect(await contactPage.getMessageError()).not.toBe('');
    });
    await test.step('Assert still on contact page', async () => {
      expect(await page.url()).toContain('/help/contact');
    });
  });

  test('TC047 @regression — Invalid email format shows error', async ({ page }) => {
    await test.step('Navigate to contact page', async () => {
      await doNavigate(page, '/help/contact');
    });
    const data = contactData.invalidSubmissions[0];
    await test.step('Read invalidSubmissions[0] from contactForm.json', async () => {
      expect(data.scenario).toBe('invalid email format');
    });
    await test.step('Fill form with invalid email format', async () => {
      await contactPage.fillContactForm(data.name, data.email, data.message);
    });
    await test.step('Submit form', async () => {
      await contactPage.submitForm();
    });
    await test.step('Assert getEmailError() not empty', async () => {
      expect(await contactPage.getEmailError()).not.toBe('');
    });
    await test.step('Assert error references email', async () => {
      expect((await contactPage.getEmailError()).toLowerCase()).toContain('email');
    });
  });

  test('TC048 @regression — Empty email field shows error', async ({ page }) => {
    await test.step('Navigate to contact page', async () => {
      await doNavigate(page, '/help/contact');
    });
    const data = contactData.invalidSubmissions[2];
    await test.step('Read invalidSubmissions[2] from contactForm.json', async () => {
      expect(data.scenario).toBe('empty email');
    });
    await test.step('Fill name and message, leave email empty', async () => {
      await contactPage.fillContactForm(data.name, '', data.message);
    });
    await test.step('Submit form', async () => {
      await contactPage.submitForm();
    });
    await test.step('Assert getEmailError() not empty', async () => {
      expect(await contactPage.getEmailError()).not.toBe('');
    });
    await test.step('Assert form not submitted', async () => {
      expect(await page.url()).toContain('/help/contact');
    });
  });

  test('TC049 @smoke — All contact form elements visible', async ({ page }) => {
    await test.step('Navigate to contact page', async () => {
      await doNavigate(page, '/help/contact');
    });
    await test.step('Assert nameInput visible', async () => {
      await doVerifyVisible(page, contactPage.nameInput, 'name input');
    });
    await test.step('Assert emailInput visible', async () => {
      await doVerifyVisible(page, contactPage.emailInput, 'email input');
    });
    await test.step('Assert messageInput visible', async () => {
      await doVerifyVisible(page, contactPage.messageInput, 'message input');
    });
    await test.step('Assert submitButton visible', async () => {
      await doVerifyVisible(page, contactPage.submitButton, 'submit button');
    });
    await test.step('Use doVerifyVisible for each element', async () => {
      await doVerifyVisible(page, contactPage.nameInput, 'name input');
      await doVerifyVisible(page, contactPage.emailInput, 'email input');
      await doVerifyVisible(page, contactPage.messageInput, 'message input');
      await doVerifyVisible(page, contactPage.submitButton, 'submit button');
    });
  });
});
