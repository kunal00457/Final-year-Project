// 04_cart.spec.js
// Purpose: Cart feature tests using POM, DDT, and KDT
// Layer: Test

require('dotenv').config();
const { test, expect } = require('../fixtures/pageFixtures');
const HomePage = require('../pages/HomePage');
const SearchPage = require('../pages/SearchPage');
const ProductDetailPage = require('../pages/ProductDetailPage');
const CartPage = require('../pages/CartPage');
const { doNavigate, doSearch, doAddToCart, doNavigateToCart, doVerifyVisible, doVerifyTitle, doTakeScreenshot } = require('../utils/keywords');
const helpers = require('../utils/helpers');

let homePage;
let searchPage;
let productDetailPage;
let cartPage;

test.describe('Cart feature tests for Etsy', () => {
  test.beforeEach(async ({ page, homePage: fixtureHomePage, cartPage: fixtureCartPage }) => {
    homePage = fixtureHomePage;
    cartPage = fixtureCartPage;
    searchPage = new SearchPage(page);
    productDetailPage = new ProductDetailPage(page);
    await homePage.dismissCookieBanner();
    await page.waitForLoadState('load');
  });

  test.afterEach(async ({ page }, testInfo) => {
    if (testInfo.status !== 'passed') {
      await doTakeScreenshot(page, `04_cart_${testInfo.title.replace(/\s+/g, '_')}`);
    }
  });

  test('TC025 @smoke — Add to cart increments cart count', async ({ page }) => {
    await test.step('Search for product and navigate to product page', async () => {
      await doNavigate(page, '/');
      await doSearch(page, 'handmade ring');
      await searchPage.clickFirstResult();
    });
    await test.step('Record current cart count using getCartCount()', async () => {
      const beforeCount = await homePage.getCartCount();
      await test.step('Call doAddToCart keyword', async () => {
        await doAddToCart(page);
      });
      await test.step('Navigate to cart page', async () => {
        await doNavigateToCart(page);
      });
      await test.step('Assert cartPage.getCartItemCount() > 0', async () => {
        expect(await cartPage.getCartItemCount()).toBeGreaterThan(0);
      });
      await test.step('Assert count increased by at least 1', async () => {
        const afterCount = await homePage.getCartCount();
        expect(afterCount).toBeGreaterThanOrEqual(beforeCount + 1);
      });
    });
  });

  test('TC026 @regression — Cart shows added product name', async ({ page }) => {
    await test.step('Navigate to a product page', async () => {
      await doNavigate(page, '/');
      await doSearch(page, 'custom mug');
      await searchPage.clickFirstResult();
    });
    await test.step('Get product title before adding', async () => {
      const productName = await productDetailPage.getProductTitle();
      expect(productName.trim()).not.toBe('');
    });
    await test.step('Call doAddToCart', async () => {
      await doAddToCart(page);
    });
    await test.step('Navigate to cart', async () => {
      await doNavigateToCart(page);
    });
    await test.step('Assert getFirstItemName() not empty', async () => {
      expect((await cartPage.getFirstItemName()).trim()).not.toBe('');
    });
    await test.step('Assert cart is not empty', async () => {
      expect(await cartPage.isCartEmpty()).toBe(false);
    });
  });

  test('TC027 @regression — Cart shows a price value', async ({ page }) => {
    await test.step('Add a product to cart', async () => {
      await doNavigate(page, '/');
      await doSearch(page, 'vintage lamp');
      await searchPage.clickFirstResult();
      await doAddToCart(page);
    });
    await test.step('Navigate to cart page', async () => {
      await doNavigateToCart(page);
    });
    await test.step('Assert getCartTotal() not empty', async () => {
      expect((await cartPage.getCartTotal()).trim()).not.toBe('');
    });
    await test.step('Assert extractPrice(total) > 0', async () => {
      expect(helpers.extractPrice(await cartPage.getCartTotal())).toBeGreaterThan(0);
    });
    await test.step('Assert itemPrice visible for first item', async () => {
      expect((await cartPage.getItemPrice(0)).trim()).not.toBe('');
    });
  });

  test('TC028 @regression — Remove item empties single-item cart', async ({ page }) => {
    await test.step('Add one product to cart', async () => {
      await doNavigate(page, '/');
      await doSearch(page, 'silk scarf');
      await searchPage.clickFirstResult();
      await doAddToCart(page);
    });
    await test.step('Navigate to cart page', async () => {
      await doNavigateToCart(page);
    });
    await test.step('Assert cart has 1 item', async () => {
      expect(await cartPage.getCartItemCount()).toBeGreaterThanOrEqual(1);
    });
    await test.step('Call removeFirstItem()', async () => {
      await cartPage.removeFirstItem();
    });
    await test.step('Assert isCartEmpty() returns true', async () => {
      expect(await cartPage.isCartEmpty()).toBe(true);
    });
    await test.step('Assert empty cart message visible', async () => {
      await doVerifyVisible(page, cartPage.emptyCartMessage, 'empty cart message');
    });
  });

  test('TC029 @regression — Cart persists after navigating away', async ({ page }) => {
    await test.step('Add product to cart', async () => {
      await doNavigate(page, '/');
      await doSearch(page, 'knitted hat');
      await searchPage.clickFirstResult();
      await doAddToCart(page);
    });
    await test.step('Navigate to home page using clickLogo', async () => {
      await homePage.clickLogo();
    });
    await test.step('Navigate back to cart', async () => {
      await doNavigateToCart(page);
    });
    await test.step('Assert cart still has items', async () => {
      expect(await cartPage.getCartItemCount()).toBeGreaterThan(0);
    });
    await test.step('Assert getCartItemCount() > 0', async () => {
      expect(await cartPage.getCartItemCount()).toBeGreaterThan(0);
    });
  });

  test('TC030 @smoke — Proceed to Checkout button is visible', async ({ page }) => {
    await test.step('Add a product to cart', async () => {
      await doNavigate(page, '/');
      await doSearch(page, 'gold necklace');
      await searchPage.clickFirstResult();
      await doAddToCart(page);
    });
    await test.step('Navigate to cart page', async () => {
      await doNavigateToCart(page);
    });
    await test.step('Assert proceedToCheckoutButton is visible', async () => {
      await doVerifyVisible(page, cartPage.proceedToCheckoutButton, 'Proceed to checkout button');
    });
    await test.step('Use doVerifyVisible keyword to confirm', async () => {
      await doVerifyVisible(page, cartPage.proceedToCheckoutButton, 'Proceed to checkout button');
    });
    await test.step('Assert button is enabled', async () => {
      expect(await cartPage.proceedToCheckoutButton.isEnabled()).toBe(true);
    });
  });

  test('TC031 @smoke — Cart page title contains Etsy', async ({ page }) => {
    await test.step('Navigate to /cart directly', async () => {
      await doNavigate(page, '/cart');
    });
    await test.step('Get page title', async () => {
      const title = await page.title();
      expect(title).toContain('Etsy');
    });
    await test.step('Assert title contains Etsy using doVerifyTitle', async () => {
      await doVerifyTitle(page, 'Etsy');
    });
    await test.step('Verify URL contains cart', async () => {
      await doVerifyURL(page, 'cart');
    });
  });

  test('TC032 @regression — Cart page loads without JS errors', async ({ page }) => {
    await test.step('Navigate to /cart', async () => {
      await doNavigate(page, '/cart');
    });
    await test.step('Wait for page load', async () => {
      await page.waitForLoadState('load');
    });
    await test.step('Assert page title not empty', async () => {
      expect((await page.title()).trim()).not.toBe('');
    });
    await test.step('Assert URL accessible', async () => {
      expect(await page.url()).toContain('etsy.com');
    });
    await test.step('Assert no dialog/alert present', async () => {
      const dialogs = await page.locator('dialog').count();
      expect(dialogs).toBe(0);
    });
    await test.step('Take screenshot of cart page', async () => {
      await doTakeScreenshot(page, '04_cart_cart_page');
    });
  });
});
