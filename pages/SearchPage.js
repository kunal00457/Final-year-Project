// SearchPage.js
// Purpose: Page object for Etsy search results page interactions
// Layer: POM

const BasePage = require('./BasePage');

class SearchPage extends BasePage {
  constructor(page) {
    super(page);
    this.resultItems = page.locator('ul[role="list"] li');
    this.resultCountText = page.getByText(/results|items found/i).first();
    this.noResultsMessage = page.getByText(/No results|Did not match any items|Try a different search/i).first();
    this.firstResultTitle = page.locator('ul[role="list"] li').first().getByRole('heading');
    this.resultImages = page.locator('ul[role="list"] li img');
    this.resultPrices = page.locator('ul[role="list"] li').locator('[data-search-results-region] span').filter({ hasText: '$' });
    this.resultLinks = page.locator('ul[role="list"] li a').filter({ hasText: '' });
    this.categoryFilterLinks = page.locator('nav[aria-label="Refine"] a');
    this.sortDropdown = page.getByRole('combobox', { name: /sort by|sort/i });
  }

  async getResultCount() {
    return await this.resultItems.count();
  }

  async getFirstResultTitle() {
    return await this.firstResultTitle.textContent().catch(() => '');
  }

  async hasNoResultsMessage() {
    return await this.noResultsMessage.isVisible().catch(() => false);
  }

  async clickFirstResult() {
    const firstLink = this.resultItems.first().locator('a').first();
    await firstLink.click();
    await this.waitForLoad();
  }

  async applyCategoryFilter(category) {
    const filter = this.categoryFilterLinks.filter({ hasText: category }).first();
    await filter.click();
    await this.waitForLoad();
  }

  async isResultsPageLoaded() {
    return (await this.getResultCount()) > 0 || (await this.hasNoResultsMessage());
  }

  async getAllResultTitles() {
    return await this.resultItems.locator('h3, h2, h4').allTextContents();
  }

  async getResultCountText() {
    return await this.resultCountText.textContent().catch(() => '');
  }

  async getFirstResultPrice() {
    return await this.resultItems.first().locator('span').filter({ hasText: '$' }).first().textContent().catch(() => '');
  }

  async getResultImagesCount() {
    return await this.resultImages.count();
  }

  async selectSortOption(option) {
    await this.sortDropdown.selectOption({ label: option });
    await this.waitForLoad();
  }
}

module.exports = SearchPage;
