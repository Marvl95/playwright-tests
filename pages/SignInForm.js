import { expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class SignInForm extends BasePage {
  constructor(page) {
    super(page);

    this.modal = page.locator('app-signin-modal');
    this.title = this.modal.locator('.modal-title');
    this.email = page.locator('#signinEmail');
    this.password = page.locator('#signinPassword');
    this.loginButton = this.modal.getByRole('button', { name: 'Login' });
  }

  async expectVisible() {
    await expect(this.title).toHaveText('Log in');
  }

  async fill({ email, password } = {}) {
    if (email !== undefined) await this.email.fill(email);
    if (password !== undefined) await this.password.fill(password);
  }

  async submit() {
    await this.loginButton.click();
  }

  async login(user) {
    await this.fill(user);
    await this.submit();
  }
}
