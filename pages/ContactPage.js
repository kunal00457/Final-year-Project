// ContactPage.js
// Purpose: Page object for Etsy contact/help page interactions
// Layer: POM

const BasePage = require('./BasePage');

class ContactPage extends BasePage {
  constructor(page) {
    super(page);
    this.nameInput = page.getByLabel(/name/i).first();
    this.emailInput = page.getByLabel(/email/i).first();
    this.messageInput = page.getByLabel(/message|question|details/i).first();
    this.submitButton = page.getByRole('button', { name: /submit|send/i }).first();
    this.confirmationMessage = page.getByText(/thank you|message sent|we will respond/i).first();
    this.emailError = page.getByText(/email.*required|invalid email|enter a valid email/i).first();
    this.messageError = page.getByText(/message.*required|enter a message|message is required/i).first();
    this.nameError = page.getByText(/name.*required|enter your name/i).first();
  }

  async navigate() {
    await super.navigate('/help/contact');
    await this.waitForLoad();
  }

  async fillContactForm(name, email, message) {
    await this.nameInput.fill(name);
    await this.emailInput.fill(email);
    await this.messageInput.fill(message);
  }

  async submitForm() {
    await this.submitButton.click();
    await this.waitForLoad();
  }

  async getConfirmationMessage() {
    return await this.confirmationMessage.textContent().catch(() => '');
  }

  async getEmailError() {
    return await this.emailError.textContent().catch(() => '');
  }

  async getMessageError() {
    return await this.messageError.textContent().catch(() => '');
  }

  async isConfirmationVisible() {
    return await this.confirmationMessage.isVisible().catch(() => false);
  }

  async clearForm() {
    await this.nameInput.fill('');
    await this.emailInput.fill('');
    await this.messageInput.fill('');
  }

  async getNameError() {
    return await this.nameError.textContent().catch(() => '');
  }
}

module.exports = ContactPage;
