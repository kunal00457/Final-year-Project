// 06_search.spec.js
// Purpose: Deep search tests using DDT and behavior-driven style
// Layer: Test

require('dotenv').config();
const { test, expect } = require('../fixtures/pageFixtures');
const SearchPage = require('../pages/SearchPage');
const { doNavigate, doSearch, doVerifyVisible, doTakeScreenshot, doVerifyTitle } = require('../utils/keywords');
const testData = require('../utils/testData');
const searchTerms = require('../test-data/searchTerms.json');
const helpers = require('../utils/helpers');

let searchPage;

test.describe('Deep search tests for Etsy', () => {
  test.beforeEach(async ({ page, homePage }) => {
    searchPage = new SearchPage(page);
    await homePage.dismissCookieBanner();
    await page.waitForLoadState('load');
  });

  test.afterEach(async ({ page }, testInfo) => {
    if (testInfo.status !== 'passed') {
      await doTakeScreenshot(page, `06_search_${testInfo.title.replace(/\s+/g, '_')}`);
    }
  });

  test('TC039 @regression — Wooden bookmark search returns titles', async ({ page }) => {
    await test.step('Navigate to home page', async () => {
      await doNavigate(page, '/');
    });
    await test.step('Search for wooden bookmark', async () => {
      await doSearch(page, 'wooden bookmark');
    });
    await test.step('Assert results loaded', async () => {
      expect(await searchPage.isResultsPageLoaded()).toBe(true);
    });
    await test.step('Assert getFirstResultTitle() length > 3', async () => {
      expect((await searchPage.getFirstResultTitle()).trim().length).toBeGreaterThan(3);
    });
    await test.step('Assert getAllResultTitles() array not empty', async () => {
      expect(await searchPage.getAllResultTitles()).not.toEqual([]);
    });
    await test.step('Log first 3 titles to console', async () => {
      const titles = await searchPage.getAllResultTitles();
      console.log('First 3 titles:', titles.slice(0, 3));
    });
  });

  test('TC040 @regression — Special characters search does not crash', async ({ page }) => {
    await test.step('Navigate to home page', async () => {
      await doNavigate(page, '/');
    });
    await test.step('Read specialCharsTerm from searchTerms.json', async () => {
      expect(searchTerms.specialCharsTerm).toBe('!@#$%');
    });
    await test.step('Call doSearch keyword with special chars', async () => {
      await doSearch(page, searchTerms.specialCharsTerm);
    });
    await test.step("Assert page title still contains 'Etsy'", async () => {
      await doVerifyTitle(page, 'Etsy');
    });
    await test.step('Assert no alert dialog appeared', async () => {
      const dialogPresent = await page.locator('dialog').count();
      expect(dialogPresent).toBe(0);
    });
    await test.step('Assert URL is accessible', async () => {
      expect(await page.url()).toContain('etsy.com');
    });
  });

  test('TC041 @regression — Very long search term — page stable', async ({ page }) => {
    await test.step('Navigate to home page', async () => {
      await doNavigate(page, '/');
    });
    await test.step('Read veryLongTerm from searchTerms.json', async () => {
      expect(searchTerms.veryLongTerm.length).toBeGreaterThan(50);
    });
    await test.step('Call doSearch keyword', async () => {
      await doSearch(page, searchTerms.veryLongTerm);
    });
    await test.step('Assert page loads within timeout', async () => {
      await page.waitForLoadState('load');
    });
    await test.step('Assert page title not empty', async () => {
      expect((await page.title()).trim()).not.toBe('');
    });
    await test.step('Assert no crash indicators visible', async () => {
      expect(await page.locator('text=Sorry, something went wrong').count()).toBe(0);
    });
  });

  test('TC042 @regression — Uppercase and lowercase same results', async ({ page }) => {
    await test.step('Search for upperCaseTerm from searchTerms.json', async () => {
      await doNavigate(page, '/');
      await doSearch(page, searchTerms.upperCaseTerm);
    });
    const countA = await searchPage.getResultCount();
    await test.step('Navigate back to home', async () => {
      await doNavigate(page, '/');
    });
    await test.step('Search for lowerCaseTerm', async () => {
      await doSearch(page, searchTerms.lowerCaseTerm);
    });
    const countB = await searchPage.getResultCount();
    await test.step('Assert countA equals countB', async () => {
      expect(countA).toEqual(countB);
    });
  });

  test('TC043 @regression — Results page has at least one image', async ({ page }) => {
    await test.step('Navigate and search for silk scarf', async () => {
      await doNavigate(page, '/');
      await doSearch(page, 'silk scarf');
    });
    await test.step('Wait for results to load', async () => {
      await page.waitForLoadState('load');
    });
    await test.step('Assert getResultImagesCount() >= 1', async () => {
      expect(await searchPage.getResultImagesCount()).toBeGreaterThanOrEqual(1);
    });
    await test.step('Assert first image has a src attribute', async () => {
      const firstImage = searchPage.resultImages.first();
      expect(await firstImage.getAttribute('src')).not.toBeNull();
    });
    await test.step('Use doVerifyVisible for first result image', async () => {
      await doVerifyVisible(page, searchPage.resultImages.first(), 'first result image');
    });
  });

  test('TC044 @regression — Two sequential searches work correctly', async ({ page }) => {
    const [firstTerm, secondTerm] = testData.VALID_SEARCH_TERMS.slice(0, 2);
    await test.step('Search for first term from VALID_SEARCH_TERMS', async () => {
      await doNavigate(page, '/');
      await doSearch(page, firstTerm);
    });
    const firstCount = await searchPage.getResultCount();
    await test.step('Assert results > 0 for first search', async () => {
      expect(firstCount).toBeGreaterThan(0);
    });
    await test.step('Navigate back to home page', async () => {
      await doNavigate(page, '/');
    });
    await test.step('Search for second term from VALID_SEARCH_TERMS', async () => {
      await doSearch(page, secondTerm);
    });
    const secondCount = await searchPage.getResultCount();
    await test.step('Assert results > 0 for second search', async () => {
      expect(secondCount).toBeGreaterThan(0);
    });
    await test.step('Assert page fully stable after both searches', async () => {
      expect(await page.title()).toContain('Etsy');
    });
  });
});
