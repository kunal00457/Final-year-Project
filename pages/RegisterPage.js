// RegisterPage.js
// Purpose: Page object for Etsy registration page interactions
// Layer: POM

const BasePage = require('./BasePage');

class RegisterPage extends BasePage {
  constructor(page) {
    super(page);
    this.firstNameInput = page.getByLabel(/first name|name/i);
    this.emailInput = page.getByLabel(/email/i);
    this.passwordInput = page.getByLabel(/password/i);
    this.registerButton = page.getByRole('button', { name: /register|create account/i });
    this.errorMessage = page.getByText(/invalid|error|required|already/i).first();
    this.signInLink = page.getByRole('link', { name: /sign in/i });
  }

  async navigate() {
    await super.navigate('/signup');
    await this.waitForLoad();
  }

  async register(firstName, email, password) {
    await this.fillFirstName(firstName);
    await this.fillEmail(email);
    await this.fillPassword(password);
    await this.clickRegister();
    await this.waitForLoad();
  }

  async fillFirstName(name) {
    await this.firstNameInput.fill(name);
  }

  async fillEmail(email) {
    await this.emailInput.fill(email);
  }

  async fillPassword(password) {
    await this.passwordInput.fill(password);
  }

  async clickRegister() {
    await this.registerButton.click();
  }

  async getErrorMessage() {
    return await this.errorMessage.textContent().catch(() => '');
  }

  async isRegistrationSuccessful() {
    return !(await this.errorMessage.isVisible().catch(() => false));
  }

  async getAllErrors() {
    return await this.page.locator('.error-message, .wt-input-error__message, .text-error').allTextContents();
  }
}

module.exports = RegisterPage;
