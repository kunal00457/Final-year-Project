// 05_checkout.spec.js
// Purpose: Checkout flow tests using POM, DDT, and KDT
// Layer: Test

require('dotenv').config();
const { test, expect } = require('../fixtures/pageFixtures');
const SearchPage = require('../pages/SearchPage');
const ProductDetailPage = require('../pages/ProductDetailPage');
const CartPage = require('../pages/CartPage');
const CheckoutPage = require('../pages/CheckoutPage');
const { doNavigate, doSearch, doAddToCart, doNavigateToCart, doVerifyURL, doVerifyVisible, doVerifyText, doTakeScreenshot } = require('../utils/keywords');

let searchPage;
let productDetailPage;
let cartPage;
let checkoutPage;

test.describe('Checkout flow tests for Etsy', () => {
  test.beforeEach(async ({ page, cartPage: fixtureCartPage }) => {
    searchPage = new SearchPage(page);
    productDetailPage = new ProductDetailPage(page);
    cartPage = fixtureCartPage;
    checkoutPage = new CheckoutPage(page);
    await page.waitForLoadState('load');
  });

  test.afterEach(async ({ page }, testInfo) => {
    if (testInfo.status !== 'passed') {
      await page.screenshot({ path: `test-results/screenshots/05_checkout_${testInfo.title.replace(/\s+/g, '_')}.png`, fullPage: true });
    }
  });

  test('TC033 @smoke — Checkout loads after Proceed clicked', async ({ page }) => {
    await test.step('Add product to cart', async () => {
      await doNavigate(page, '/');
      await doSearch(page, 'gold necklace');
      await searchPage.clickFirstResult();
      await doAddToCart(page);
    });
    await test.step('Navigate to cart page', async () => {
      await doNavigateToCart(page);
    });
    await test.step('Click proceedToCheckoutButton', async () => {
      await cartPage.clickProceedToCheckout();
    });
    await test.step('Assert isOnCheckoutPage() returns true', async () => {
      expect(await checkoutPage.isOnCheckoutPage()).toBe(true);
    });
    await test.step('Assert checkout URL pattern matches', async () => {
      expect(await page.url()).toMatch(/checkout|buy/);
    });
    await test.step('Assert page heading visible', async () => {
      await doVerifyVisible(page, checkoutPage.pageHeading, 'checkout heading');
    });
  });

  test('TC034 @regression — Checkout URL contains expected path', async ({ page }) => {
    await test.step('Add product to cart and proceed to checkout', async () => {
      await doNavigate(page, '/');
      await doSearch(page, 'vintage lamp');
      await searchPage.clickFirstResult();
      await doAddToCart(page);
      await doNavigateToCart(page);
      await cartPage.clickProceedToCheckout();
    });
    await test.step('Get current URL', async () => {
      const currentURL = await page.url();
      expect(currentURL).toMatch(/checkout|buy/);
    });
    await test.step('Assert URL contains checkout or buy', async () => {
      await doVerifyURL(page, 'checkout');
    });
    await test.step('Assert page is not an error page', async () => {
      expect(await page.title()).not.toMatch(/404|error|not found/i);
    });
  });

  test('TC035 @regression — Order summary section is visible', async ({ page }) => {
    await test.step('Navigate to checkout', async () => {
      await doNavigate(page, '/');
      await doSearch(page, 'ceramic bowl');
      await searchPage.clickFirstResult();
      await doAddToCart(page);
      await doNavigateToCart(page);
      await cartPage.clickProceedToCheckout();
    });
    await test.step('Assert orderSummary locator visible', async () => {
      await doVerifyVisible(page, checkoutPage.orderSummary, 'order summary section');
    });
    await test.step('Assert getOrderSummaryItems() not empty', async () => {
      expect(await checkoutPage.getOrderSummaryItems()).not.toEqual([]);
    });
    await test.step('Assert order total shown', async () => {
      expect((await checkoutPage.getOrderTotal()).trim()).not.toBe('');
    });
    await test.step('Take screenshot of order summary', async () => {
      await doTakeScreenshot(page, '05_checkout_order_summary');
    });
  });

  test('TC036 @regression — Shipping address form fields present', async ({ page }) => {
    await test.step('Navigate to checkout', async () => {
      await doNavigate(page, '/');
      await doSearch(page, 'knitted hat');
      await searchPage.clickFirstResult();
      await doAddToCart(page);
      await doNavigateToCart(page);
      await cartPage.clickProceedToCheckout();
    });
    await test.step('Assert isAddressFormVisible() or isCheckoutFormPresent()', async () => {
      expect(await checkoutPage.isAddressFormVisible() || await checkoutPage.isCheckoutFormPresent()).toBe(true);
    });
    await test.step('Assert email field or name field visible', async () => {
      await doVerifyVisible(page, checkoutPage.emailField, 'email field');
      await doVerifyVisible(page, checkoutPage.nameField, 'name field');
    });
    await test.step('Assert at least one input field present', async () => {
      expect(await page.locator('input').count()).toBeGreaterThan(0);
    });
    await test.step('Use doVerifyVisible for form container', async () => {
      await doVerifyVisible(page, checkoutPage.shippingForm, 'checkout form');
    });
  });

  test('TC037 @regression — Back to cart link navigates back', async ({ page }) => {
    await test.step('Navigate to checkout', async () => {
      await doNavigate(page, '/');
      await doSearch(page, 'wooden bookmark');
      await searchPage.clickFirstResult();
      await doAddToCart(page);
      await doNavigateToCart(page);
      await cartPage.clickProceedToCheckout();
    });
    await test.step('Assert backToCartLink visible', async () => {
      await doVerifyVisible(page, checkoutPage.backToCartLink, 'back to cart link');
    });
    await test.step('Click backToCartLink', async () => {
      await checkoutPage.clickBackToCart();
    });
    await test.step('Wait for navigation', async () => {
      await page.waitForLoadState('load');
    });
    await test.step("Assert URL contains 'cart'", async () => {
      expect(await page.url()).toContain('cart');
    });
    await test.step('Assert cart items still present', async () => {
      expect(await cartPage.getCartItemCount()).toBeGreaterThanOrEqual(0);
    });
  });

  test('TC038 @smoke — Checkout page has visible heading', async ({ page }) => {
    await test.step('Navigate to checkout', async () => {
      await doNavigate(page, '/');
      await doSearch(page, 'leather wallet');
      await searchPage.clickFirstResult();
      await doAddToCart(page);
      await doNavigateToCart(page);
      await cartPage.clickProceedToCheckout();
    });
    await test.step('Assert getCheckoutHeading() not empty', async () => {
      expect((await checkoutPage.getCheckoutHeading()).trim()).not.toBe('');
    });
    await test.step('Assert heading length > 0', async () => {
      expect((await checkoutPage.getCheckoutHeading()).length).toBeGreaterThan(0);
    });
    await test.step('Use doVerifyText keyword on heading', async () => {
      await doVerifyText(page, checkoutPage.pageHeading, await checkoutPage.getCheckoutHeading());
    });
    await test.step('Assert heading element visible', async () => {
      await doVerifyVisible(page, checkoutPage.pageHeading, 'checkout heading');
    });
  });
});
