// CheckoutPage.js
// Purpose: Page object for Etsy checkout page interactions
// Layer: POM

const BasePage = require('./BasePage');

class CheckoutPage extends BasePage {
  constructor(page) {
    super(page);
    this.pageHeading = page.getByRole('heading').first();
    this.orderSummary = page.locator('div[data-order-summary]');
    this.backToCartLink = page.getByRole('link', { name: /back to cart/i });
    this.shippingForm = page.locator('form');
    this.continueButton = page.getByRole('button', { name: /continue|payment|buy/i }).first();
    this.emailField = page.getByLabel(/email/i).first();
    this.nameField = page.getByLabel(/name/i).first();
    this.addressField = page.getByLabel(/address/i).first();
    this.cityField = page.getByLabel(/city/i).first();
    this.zipField = page.getByLabel(/zip|postal/i).first();
    this.orderTotal = page.locator('div[data-order-summary]').getByText(/total/i).first();
  }

  async isOnCheckoutPage() {
    return (await this.getURL()).includes('checkout') || (await this.getURL()).includes('buy');
  }

  async getCheckoutHeading() {
    return await this.pageHeading.textContent().catch(() => '');
  }

  async getOrderSummaryItems() {
    return await this.orderSummary.locator('li').allTextContents();
  }

  async clickBackToCart() {
    await this.backToCartLink.click();
    await this.waitForLoad();
  }

  async isAddressFormVisible() {
    return await this.shippingForm.isVisible().catch(() => false);
  }

  async getOrderTotal() {
    return await this.orderTotal.textContent().catch(() => '');
  }

  async fillShippingEmail(email) {
    await this.emailField.fill(email);
  }

  async fillShippingName(name) {
    await this.nameField.fill(name);
  }

  async isCheckoutFormPresent() {
    return await this.shippingForm.count() > 0;
  }
}

module.exports = CheckoutPage;
