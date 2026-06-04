// BasePage.js
// Purpose: Common page actions and helpers for all page objects
// Layer: POM

class BasePage {
  constructor(page) {
    this.page = page;
  }

  async navigate(path) {
    await this.page.goto(`${process.env.BASE_URL}${path}`, { waitUntil: 'domcontentloaded' });
  }

  async getTitle() {
    return await this.page.title();
  }

  async waitForLoad() {
    await this.page.waitForLoadState('load');
  }

  async takeScreenshot(name) {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    return await this.page.screenshot({ path: `test-results/screenshots/${name}-${timestamp}.png`, fullPage: true });
  }

  async scrollToBottom() {
    await this.page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await this.page.waitForTimeout(1000);
  }

  async scrollToTop() {
    await this.page.evaluate(() => window.scrollTo(0, 0));
    await this.page.waitForTimeout(500);
  }

  async waitForNetworkIdle() {
    try {
      await this.page.waitForLoadState('networkidle', { timeout: 20000 });
    } catch (error) {
      return;
    }
  }

  async isElementVisible(locator) {
    return await locator.isVisible();
  }

  async clearAndFill(locator, text) {
    await locator.fill('');
    await locator.type(text);
  }

  async waitForURL(pattern) {
    await this.page.waitForURL(pattern, { timeout: 10000 });
  }

  async getURL() {
    return this.page.url();
  }

  async dismissCookieBanner() {
    const cookieButton = this.page.getByRole('button', { name: /accept/i });
    if (await cookieButton.isVisible().catch(() => false)) {
      await cookieButton.click();
    }
  }

  async closeModalIfPresent() {
    const closeButton = this.page.getByRole('button', { name: /close|dismiss/i });
    if (await closeButton.isVisible().catch(() => false)) {
      await closeButton.click();
    }
  }

  async waitForSelector(selector) {
    return await this.page.waitForSelector(selector, { timeout: 10000 });
  }

  async hoverOverElement(locator) {
    await locator.hover();
  }
}

module.exports = BasePage;
