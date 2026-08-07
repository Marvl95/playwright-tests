import { BasePage } from './BasePage';

export class HomePage extends BasePage {
  constructor(page) {
    super(page);
    this.signUpButton = page.getByRole('button', { name: 'Sign up' });
    this.signInButton = page.getByRole('button', { name: 'Sign in' });
  }

  async openRegistrationForm() {
    await this.signUpButton.click();
  }

  async openLoginForm() {
    await this.signInButton.click();
  }
}
