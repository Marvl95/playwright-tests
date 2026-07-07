import { BasePage } from './BasePage';

// Landing page — its job here is to open the registration modal.
export class HomePage extends BasePage {
  constructor(page) {
    super(page);
    this.signUpButton = page.getByRole('button', { name: 'Sign up' });
  }

  async open() {
    await this.goto('/');
  }

  async openRegistrationForm() {
    await this.signUpButton.click();
  }
}
