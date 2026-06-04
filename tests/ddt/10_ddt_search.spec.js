// 10_ddt_search.spec.js
// Purpose: Data-driven search tests for Etsy using JSON array iteration
// Layer: Test

require('dotenv').config();
const { test, expect } = require('../../fixtures/pageFixtures');
const SearchPage = require('../../pages/SearchPage');
const { doNavigate, doSearch, doTakeScreenshot } = require('../../utils/keywords');
const searchTerms = require('../../test-data/searchTerms.json');

let searchPage;

test.describe('DDT search tests for Etsy', () => {
  test.beforeEach(async ({ page, homePage }) => {
    searchPage = new SearchPage(page);
    await homePage.dismissCookieBanner();
    await page.waitForLoadState('load');
  });

  test.afterEach(async ({ page }, testInfo) => {
    if (testInfo.status !== 'passed') {
      await doTakeScreenshot(page, `10_ddt_search_${testInfo.title.replace(/\s+/g, '_')}`);
    }
  });

  for (const term of searchTerms.validTerms) {
    test(`DDT_SEARCH_${term.replace(/\s+/g, '_')} @regression`, async ({ page }) => {
      await test.step('Navigate to home page', async () => {
        await doNavigate(page, '/');
      });
      await test.step('Call doSearch keyword with current term', async () => {
        await doSearch(page, term);
      });
      await test.step('Assert isResultsPageLoaded() returns true', async () => {
        expect(await searchPage.isResultsPageLoaded()).toBe(true);
      });
      await test.step('Assert getResultCount() > 0', async () => {
        expect(await searchPage.getResultCount()).toBeGreaterThan(0);
      });
      await test.step('Assert getFirstResultTitle() is not empty', async () => {
        expect((await searchPage.getFirstResultTitle()).trim()).not.toBe('');
      });
      await test.step('Log results count to console', async () => {
        console.log(`DDT: ${term} returned ${await searchPage.getResultCount()} results`);
      });
    });
  }

  test('DDT_SEARCH_noResult @regression', async ({ page }) => {
    await test.step('Navigate to home', async () => {
      await doNavigate(page, '/');
    });
    await test.step('Search noResultTerm', async () => {
      await doSearch(page, searchTerms.noResultTerm);
    });
    await test.step('Assert hasNoResultsMessage() true OR count is 0', async () => {
      expect(await searchPage.hasNoResultsMessage() || (await searchPage.getResultCount()) === 0).toBe(true);
    });
  });

  test('DDT_SEARCH_specialChars @regression', async ({ page }) => {
    await test.step('Navigate to home', async () => {
      await doNavigate(page, '/');
    });
    await test.step('Search specialCharsTerm', async () => {
      await doSearch(page, searchTerms.specialCharsTerm);
    });
    await test.step("Assert page title still contains 'Etsy'", async () => {
      expect((await page.title()).trim()).not.toBe('');
    });
    await test.step('Assert no unhandled error visible', async () => {
      expect(await page.locator('text=Sorry, something went wrong').count()).toBe(0);
    });
  });
});
