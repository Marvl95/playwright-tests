import { expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class GaragePage extends BasePage {
  constructor(page) {
    super(page);
    this.url = /\/panel\/garage/;
    this.heading = page.getByRole('heading', { name: 'Garage', level: 1 });
    this.addCarButton = page.getByRole('button', { name: 'Add car' });
    // Illustration shown only while the garage has no cars.
    this.emptyGarage = page.locator('.panel-empty');
    this.sidebar = page.locator('.sidebar');
    // Located by href to stay independent of the icon/whitespace in the label.
    this.profileLink = this.sidebar.locator('a[href="/panel/profile"]');
  }

  async open() {
    await this.goto('/panel/garage');
  }

  async openProfile() {
    await this.profileLink.click();
  }

  async expectLoaded() {
    await expect(this.page).toHaveURL(this.url);
  }
}
