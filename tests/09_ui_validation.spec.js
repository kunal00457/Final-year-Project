// 09_ui_validation.spec.js
// Purpose: UI validation tests for Etsy home and navigation elements
// Layer: Test

require('dotenv').config();
const { test, expect } = require('../fixtures/pageFixtures');
const HomePage = require('../pages/HomePage');
const SearchPage = require('../pages/SearchPage');
const { doNavigate, doSearch, doVerifyTitle, doVerifyVisible, doTakeScreenshot } = require('../utils/keywords');

let homePage;
let searchPage;

test.describe('UI validation tests for Etsy', () => {
  test.beforeEach(async ({ page, homePage: fixtureHomePage }) => {
    homePage = fixtureHomePage;
    searchPage = new SearchPage(page);
    await page.waitForLoadState('load');
  });

  test.afterEach(async ({ page }, testInfo) => {
    if (testInfo.status !== 'passed') {
      await doTakeScreenshot(page, `09_ui_validation_${testInfo.title.replace(/\s+/g, '_')}`);
    }
  });

  test('TC054 @smoke — Home page title contains Etsy', async ({ page }) => {
    await test.step('Navigate to home page', async () => {
      await doNavigate(page, '/');
    });
    await test.step("Call doVerifyTitle keyword with 'Etsy'", async () => {
      await doVerifyTitle(page, 'Etsy');
    });
    await test.step('Assert title length > 0', async () => {
      expect((await page.title()).length).toBeGreaterThan(0);
    });
    await test.step('Assert title is a non-empty string', async () => {
      expect(typeof await page.title()).toBe('string');
      expect((await page.title()).trim()).not.toBe('');
    });
    await test.step('Log actual title to console', async () => {
      console.log(`Page title: ${await page.title()}`);
    });
  });

  test('TC055 @smoke — Etsy logo visible on home page', async ({ page }) => {
    await test.step('Navigate to home page', async () => {
      await doNavigate(page, '/');
    });
    await test.step('Assert logo locator visible', async () => {
      await doVerifyVisible(page, homePage.logo, 'Etsy logo');
    });
    await test.step('Use doVerifyVisible keyword for logo', async () => {
      await doVerifyVisible(page, homePage.logo, 'Etsy logo');
    });
    await test.step('Assert logo is not hidden', async () => {
      expect(await homePage.logo.isHidden()).toBe(false);
    });
    await test.step('Take screenshot of header area', async () => {
      await doTakeScreenshot(page, '09_ui_validation_logo');
    });
  });

  test('TC056 @smoke — Search bar visible and enabled', async ({ page }) => {
    await test.step('Navigate to home page', async () => {
      await doNavigate(page, '/');
    });
    await test.step('Assert searchInput visible', async () => {
      await doVerifyVisible(page, homePage.searchInput, 'search input');
    });
    await test.step('Assert searchInput is enabled (not disabled)', async () => {
      expect(await homePage.searchInput.isEnabled()).toBe(true);
    });
    await test.step('Use doVerifyVisible keyword for searchInput', async () => {
      await doVerifyVisible(page, homePage.searchInput, 'search input');
    });
    await test.step('Assert searchButton visible', async () => {
      await doVerifyVisible(page, homePage.searchButton, 'search button');
    });
  });

  test('TC057 @smoke — Sign In link visible on home page', async ({ page }) => {
    await test.step('Navigate to home page', async () => {
      await doNavigate(page, '/');
    });
    await test.step('Assert signInLink visible', async () => {
      await doVerifyVisible(page, homePage.signInLink, 'sign in link');
    });
    await test.step('Use doVerifyVisible keyword', async () => {
      await doVerifyVisible(page, homePage.signInLink, 'sign in link');
    });
    await test.step('Assert link has href containing signin', async () => {
      expect(await homePage.signInLink.getAttribute('href')).toContain('signin');
    });
    await test.step("Assert link text contains 'Sign'", async () => {
      expect((await homePage.signInLink.textContent()).toLowerCase()).toContain('sign');
    });
  });

  test('TC058 @regression — Logo still visible after search', async ({ page }) => {
    await test.step('Navigate to home page', async () => {
      await doNavigate(page, '/');
    });
    await test.step('Perform a search using doSearch keyword', async () => {
      await doSearch(page, 'handmade ring');
    });
    await test.step('Assert results page loaded', async () => {
      expect(await searchPage.isResultsPageLoaded()).toBe(true);
    });
    await test.step('Navigate back to home using clickLogo', async () => {
      await homePage.clickLogo();
    });
    await test.step('Assert logo still visible after navigation', async () => {
      await doVerifyVisible(page, homePage.logo, 'Etsy logo');
    });
    await test.step("Assert title still contains 'Etsy'", async () => {
      await doVerifyTitle(page, 'Etsy');
    });
  });

  test('TC059 @smoke — Home page loads within 10 seconds', async ({ page }) => {
    await test.step('Record start time with Date.now()', async () => {
      const startTime = Date.now();
      await doNavigate(page, '/');
      await page.waitForLoadState('load');
      const endTime = Date.now();
      await test.step('Assert elapsed time < 10000ms', async () => {
        expect(endTime - startTime).toBeLessThan(10000);
      });
      await test.step('Log actual load time to console', async () => {
        console.log(`Home page load time: ${endTime - startTime}ms`);
      });
    });
  });
});
