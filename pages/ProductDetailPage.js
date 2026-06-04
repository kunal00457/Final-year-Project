// ProductDetailPage.js
// Purpose: Page object for Etsy product detail interactions
// Layer: POM

const BasePage = require('./BasePage');

class ProductDetailPage extends BasePage {
  constructor(page) {
    super(page);
    this.productTitle = page.getByRole('heading').first();
    this.productPrice = page.locator('p[data-buy-box-region="price"], span[data-buy-box-region="price"]');
    this.addToCartButton = page.getByRole('button', { name: /add to cart|add to basket/i });
    this.addToFavoritesButton = page.getByRole('button', { name: /favorite|heart/i }).first();
    this.sellerName = page.getByRole('link', { name: /shop|seller/i }).first();
    this.productDescription = page.locator('#description-text, .wt-break-word');
    this.productImages = page.locator('img[data-index]');
    this.quantityInput = page.getByLabel(/quantity/i).first();
    this.variantSelectors = page.locator('select');
    this.breadcrumbs = page.locator('nav[aria-label="Breadcrumb"] a');
  }

  async getProductTitle() {
    return await this.productTitle.textContent().catch(() => '');
  }

  async getProductPrice() {
    return await this.productPrice.first().textContent().catch(() => '');
  }

  async clickAddToCart() {
    await this.addToCartButton.click();
    await this.waitForLoad();
  }

  async clickAddToFavorites() {
    await this.addToFavoritesButton.click();
  }

  async getSellerName() {
    return await this.sellerName.textContent().catch(() => '');
  }

  async isAddToCartEnabled() {
    return await this.addToCartButton.isEnabled().catch(() => false);
  }

  async getProductDescription() {
    return await this.productDescription.textContent().catch(() => '');
  }

  async setQuantity(qty) {
    if (await this.quantityInput.count() > 0) {
      await this.quantityInput.fill(String(qty));
    }
  }

  async selectVariant(label, value) {
    const selector = this.page.getByLabel(new RegExp(label, 'i'));
    await selector.selectOption({ label: value });
  }

  async getImageCount() {
    return await this.productImages.count();
  }

  async isOnProductPage() {
    return (await this.getURL()).includes('/listing/');
  }
}

module.exports = ProductDetailPage;
