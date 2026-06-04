// CartPage.js
// Purpose: Page object for Etsy cart page interactions
// Layer: POM

const BasePage = require('./BasePage');

class CartPage extends BasePage {
  constructor(page) {
    super(page);
    this.cartItems = page.locator('div[data-cart-item]');
    this.cartItemNames = page.locator('div[data-cart-item] h3');
    this.removeButtons = page.getByRole('button', { name: /remove|delete|trash/i });
    this.cartTotal = page.locator('div[data-order-summary] span').filter({ hasText: '$' }).first();
    this.proceedToCheckoutButton = page.getByRole('button', { name: /proceed to checkout|checkout/i });
    this.emptyCartMessage = page.getByText(/Your cart is empty|cart is empty/i).first();
    this.quantityInputs = page.locator('input[type="number"]');
    this.itemPrices = page.locator('div[data-cart-item] span').filter({ hasText: '$' });
  }

  async navigate() {
    await super.navigate('/cart');
    await this.waitForLoad();
  }

  async getCartItemCount() {
    return await this.cartItems.count();
  }

  async getFirstItemName() {
    return await this.cartItemNames.first().textContent().catch(() => '');
  }

  async getCartTotal() {
    return await this.cartTotal.textContent().catch(() => '');
  }

  async removeFirstItem() {
    if (await this.removeButtons.count() > 0) {
      await this.removeButtons.first().click();
      await this.waitForLoad();
    }
  }

  async clickProceedToCheckout() {
    await this.proceedToCheckoutButton.click();
    await this.waitForLoad();
  }

  async isCartEmpty() {
    return await this.emptyCartMessage.isVisible().catch(() => false);
  }

  async getAllItemNames() {
    return await this.cartItemNames.allTextContents();
  }

  async updateItemQuantity(index, qty) {
    const input = this.quantityInputs.nth(index);
    if (await input.count() > 0) {
      await input.fill(String(qty));
      await input.press('Enter');
      await this.waitForLoad();
    }
  }

  async getItemPrice(index) {
    return await this.itemPrices.nth(index).textContent().catch(() => '');
  }
}

module.exports = CartPage;
