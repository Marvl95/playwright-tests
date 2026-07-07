import { expect } from '@playwright/test';
import { BasePage } from './BasePage';

// User's garage, opened right after a successful registration.
export class GaragePage extends BasePage {
  constructor(page) {
    super(page);
    this.url = /\/panel\/garage/;
    this.addCarButton = page.getByRole('button', { name: 'Add car' });
  }

  async expectLoaded() {
    await expect(this.page).toHaveURL(this.url);
  }
}
