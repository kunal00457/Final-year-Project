// HomePage.js
// Purpose: Page object for Etsy home page interactions
// Layer: POM

const BasePage = require('./BasePage');

class HomePage extends BasePage {
  constructor(page) {
    super(page);
    this.searchInput = page.getByRole('searchbox');
    this.searchButton = page.getByRole('button', { name: /search/i });
    this.signInLink = page.getByRole('link', { name: /sign in|sign in/i });
    this.registerLink = page.getByRole('link', { name: /register|sign up/i });
    this.cartIcon = page.getByRole('link', { name: /cart/i });
    this.cartCount = page.locator('span[data-test-id="cart-count"]');
    this.logo = page.getByRole('link', { name: /etsy/i });
    this.footerSubscribeInput = page.getByPlaceholder('Email address');
    this.footerSubscribeButton = page.getByRole('button', { name: /subscribe|sign up/i }).last();
    this.userAccountLink = page.getByRole('link', { name: /account|your account/i });
    this.categoryNav = page.locator('nav[aria-label="Categories"]');
  }

  async navigate() {
    await super.navigate('/');
    await this.waitForLoad();
  }

  async searchForProduct(keyword) {
    await this.searchInput.fill(keyword);
    await this.searchInput.press('Enter');
    await this.waitForLoad();
  }

  async clickSignIn() {
    await this.signInLink.click();
  }

  async clickRegister() {
    await this.registerLink.click();
  }

  async getCartCount() {
    if (await this.cartCount.count() === 0) {
      return 0;
    }
    const countText = await this.cartCount.textContent();
    return parseInt(countText || '0', 10);
  }

  async clickCartIcon() {
    await this.cartIcon.click();
  }

  async subscribeNewsletter(email) {
    await this.footerSubscribeInput.fill(email);
    await this.footerSubscribeButton.click();
    await this.waitForLoad();
  }

  async isUserLoggedIn() {
    return await this.userAccountLink.isVisible().catch(() => false);
  }

  async clickLogo() {
    await this.logo.click();
    await this.waitForLoad();
  }

  async getCategoryLinks() {
    return this.categoryNav.locator('a');
  }
}

module.exports = HomePage;
