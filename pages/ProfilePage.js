import { expect } from '@playwright/test';
import { BasePage } from './BasePage';

export const PROFILE_ENDPOINT = '**/api/users/profile';

export const buildProfile = (overrides = {}) => ({
  userId: 1,
  photoFilename: 'default-user.png',
  name: 'John',
  lastName: 'Dou',
  ...overrides,
});

export class ProfilePage extends BasePage {
  constructor(page) {
    super(page);
    this.url = /\/panel\/profile/;
    this.heading = page.getByRole('heading', { name: 'Profile', level: 1 });
    this.fullName = page.locator('.profile_name');
    this.photo = page.locator('.profile_photo');
    this.editProfileButton = page.getByRole('button', { name: 'Edit profile' });
  }

  async open() {
    await this.goto('/panel/profile');
  }

  // Must be registered before open(), otherwise the real request already fired.
  async mockProfile(profile) {
    await this.page.route(PROFILE_ENDPOINT, (route) =>
      route.fulfill({ json: { status: 'ok', data: profile } }),
    );
  }

  waitForProfileResponse() {
    return this.page.waitForResponse(PROFILE_ENDPOINT);
  }

  async expectLoaded() {
    await expect(this.page).toHaveURL(this.url);
  }
}
