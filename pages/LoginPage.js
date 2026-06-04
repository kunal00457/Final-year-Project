// LoginPage.js
// Purpose: Page object for Etsy login page interactions
// Layer: POM

const BasePage = require('./BasePage');

class LoginPage extends BasePage {
  constructor(page) {
    super(page);
    this.emailInput = page.getByLabel(/email|username/i);
    this.passwordInput = page.getByLabel(/password/i);
    this.signInButton = page.getByRole('button', { name: /sign in/i });
    this.errorMessage = page.getByText(/incorrect|invalid|error|required/i).first();
    this.registerLink = page.getByRole('link', { name: /register|sign up/i });
    this.forgotPasswordLink = page.getByRole('link', { name: /forgot password/i });
  }

  async navigate() {
    await super.navigate('/signin');
    await this.waitForLoad();
  }

  async login(email, password) {
    await this.enterEmail(email);
    await this.enterPassword(password);
    await this.clickSignIn();
    await this.waitForLoad();
  }

  async enterEmail(email) {
    await this.emailInput.fill(email);
  }

  async enterPassword(password) {
    await this.passwordInput.fill(password);
  }

  async clickSignIn() {
    await this.signInButton.click();
  }

  async getErrorMessage() {
    return await this.errorMessage.textContent().catch(() => '');
  }

  async isErrorVisible() {
    return await this.errorMessage.isVisible().catch(() => false);
  }

  async isOnLoginPage() {
    return (await this.getURL()).includes('signin');
  }

  async clickForgotPassword() {
    await this.forgotPasswordLink.click();
  }
}

module.exports = LoginPage;
