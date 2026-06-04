// 03_products.spec.js
// Purpose: Product search and result tests using POM, DDT, and KDT
// Layer: Test

require('dotenv').config();
const { test, expect } = require('../fixtures/pageFixtures');
const SearchPage = require('../pages/SearchPage');
const ProductDetailPage = require('../pages/ProductDetailPage');
const { doNavigate, doSearch, doVerifyTitle, doTakeScreenshot, doVerifyVisible } = require('../utils/keywords');
const testData = require('../utils/testData');
const helpers = require('../utils/helpers');
const searchTerms = require('../test-data/searchTerms.json');

let searchPage;
let productDetailPage;

test.describe('Product search and product detail tests for Etsy', () => {
  test.beforeEach(async ({ page, homePage }) => {
    searchPage = new SearchPage(page);
    productDetailPage = new ProductDetailPage(page);
    await homePage.dismissCookieBanner();
    await page.waitForLoadState('load');
  });

  test.afterEach(async ({ page }, testInfo) => {
    if (testInfo.status !== 'passed') {
      await doTakeScreenshot(page, `03_products_${testInfo.title.replace(/\s+/g, '_')}`);
    }
  });

  test('TC017 @smoke — Search returns results for valid term', async ({ page }) => {
    await test.step('Navigate to home page', async () => {
      await doNavigate(page, '/');
    });
    await test.step('Read handmade ring from searchTerms.json', async () => {
      expect(searchTerms.validTerms[0]).toBe('handmade ring');
    });
    await test.step('Call doSearch keyword with that term', async () => {
      await doSearch(page, searchTerms.validTerms[0]);
    });
    await test.step('Assert searchPage.isResultsPageLoaded() is true', async () => {
      expect(await searchPage.isResultsPageLoaded()).toBe(true);
    });
    await test.step('Assert searchPage.getResultCount() > 0', async () => {
      expect(await searchPage.getResultCount()).toBeGreaterThan(0);
    });
    await test.step('Take screenshot of results', async () => {
      await doTakeScreenshot(page, '03_products_search_results');
    });
  });

  test('TC018 @regression — No-result search shows empty state', async ({ page }) => {
    await test.step('Navigate to home page', async () => {
      await doNavigate(page, '/');
    });
    await test.step('Read noResultTerm from searchTerms.json', async () => {
      expect(searchTerms.noResultTerm).toBeDefined();
    });
    await test.step('Call doSearch keyword', async () => {
      await doSearch(page, searchTerms.noResultTerm);
    });
    await test.step('Assert hasNoResultsMessage() returns true', async () => {
      expect(await searchPage.hasNoResultsMessage()).toBe(true);
    });
    await test.step('Assert result count is 0', async () => {
      expect(await searchPage.getResultCount()).toBe(0);
    });
    await test.step('Assert page still stable (no crash)', async () => {
      expect(await page.title().then((title) => typeof title === 'string')).toBe(true);
    });
  });

  test('TC019 @regression — Empty search does not crash page', async ({ page }) => {
    await test.step('Navigate to home page', async () => {
      await doNavigate(page, '/');
    });
    await test.step('Click search input', async () => {
      const searchInput = page.getByRole('searchbox');
      await searchInput.click();
    });
    await test.step('Press Enter with empty input', async () => {
      const searchInput = page.getByRole('searchbox');
      await searchInput.press('Enter');
      await page.waitForLoadState('load');
    });
    await test.step("Assert page title still contains 'Etsy'", async () => {
      await doVerifyTitle(page, 'Etsy');
    });
    await test.step('Assert URL is still reachable', async () => {
      expect(await page.url()).toContain('etsy.com');
    });
    await test.step('Assert no JS error dialog visible', async () => {
      const dialogPresent = await page.isVisible('dialog');
      expect(dialogPresent).toBe(false);
    });
  });

  test('TC020 @regression — First result has visible title', async ({ page }) => {
    const keyword = testData.getRandomItem(testData.VALID_SEARCH_TERMS);
    await test.step('Navigate to home page', async () => {
      await doNavigate(page, '/');
    });
    await test.step('Search for random term from VALID_SEARCH_TERMS', async () => {
      await doSearch(page, keyword);
    });
    await test.step('Wait for results page to load', async () => {
      await page.waitForLoadState('load');
    });
    await test.step('Assert getFirstResultTitle() not empty string', async () => {
      const title = await searchPage.getFirstResultTitle();
      expect(title.trim()).not.toBe('');
    });
    await test.step('Assert title length > 3 characters', async () => {
      const title = await searchPage.getFirstResultTitle();
      expect(title.trim().length).toBeGreaterThan(3);
    });
    await test.step('Log the title text to console', async () => {
      console.log(`First result title: ${await searchPage.getFirstResultTitle()}`);
    });
  });

  test('TC021 @regression — First result has visible price', async ({ page }) => {
    const keyword = testData.getRandomItem(testData.VALID_SEARCH_TERMS);
    await test.step('Navigate to home and search', async () => {
      await doNavigate(page, '/');
      await doSearch(page, keyword);
    });
    await test.step('Wait for results', async () => {
      await page.waitForLoadState('load');
    });
    await test.step('Assert getFirstResultPrice() not empty', async () => {
      const price = await searchPage.getFirstResultPrice();
      expect(price.trim()).not.toBe('');
    });
    await test.step('Assert extracted price > 0 using extractPrice helper', async () => {
      expect(helpers.extractPrice(await searchPage.getFirstResultPrice())).toBeGreaterThan(0);
    });
    await test.step('Log price to console', async () => {
      console.log(`First result price: ${await searchPage.getFirstResultPrice()}`);
    });
  });

  test('TC022 @smoke — Result count text shown on results page', async ({ page }) => {
    await test.step('Search for ceramic bowl', async () => {
      await doNavigate(page, '/');
      await doSearch(page, 'ceramic bowl');
    });
    await test.step('Wait for results to load', async () => {
      await page.waitForLoadState('load');
    });
    await test.step('Assert getResultCountText() not empty', async () => {
      expect((await searchPage.getResultCountText()).trim()).not.toBe('');
    });
    await test.step('Assert text contains digit characters', async () => {
      const text = await searchPage.getResultCountText();
      expect(/\d/.test(text)).toBe(true);
    });
    await test.step('Verify at least 1 result image visible', async () => {
      expect(await searchPage.getResultImagesCount()).toBeGreaterThanOrEqual(1);
    });
  });

  test('TC023 @smoke — Clicking first result loads product page', async ({ page }) => {
    await test.step('Search for leather wallet', async () => {
      await doNavigate(page, '/');
      await doSearch(page, 'leather wallet');
    });
    await test.step('Wait for results', async () => {
      await page.waitForLoadState('load');
    });
    await test.step('Call searchPage.clickFirstResult()', async () => {
      await searchPage.clickFirstResult();
    });
    await test.step('Assert isOnProductPage() returns true', async () => {
      expect(await productDetailPage.isOnProductPage()).toBe(true);
    });
    await test.step("Assert URL contains '/listing/'", async () => {
      expect(await page.url()).toContain('/listing/');
    });
    await test.step('Assert product title visible', async () => {
      await doVerifyVisible(page, productDetailPage.productTitle, 'product title');
    });
  });

  test('TC024 @regression — Product detail has title price seller', async ({ page }) => {
    await test.step('Search for gold necklace and click first result', async () => {
      await doNavigate(page, '/');
      await doSearch(page, 'gold necklace');
      await searchPage.clickFirstResult();
    });
    await test.step('Assert getProductTitle() not empty', async () => {
      expect((await productDetailPage.getProductTitle()).trim()).not.toBe('');
    });
    await test.step('Assert getProductPrice() not empty', async () => {
      expect((await productDetailPage.getProductPrice()).trim()).not.toBe('');
    });
    await test.step('Assert getSellerName() not empty', async () => {
      expect((await productDetailPage.getSellerName()).trim()).not.toBe('');
    });
    await test.step('Assert addToCartButton visible', async () => {
      await doVerifyVisible(page, productDetailPage.addToCartButton, 'Add to cart button');
    });
    await test.step('Take screenshot of product detail page', async () => {
      await doTakeScreenshot(page, '03_products_product_detail');
    });
  });
});
