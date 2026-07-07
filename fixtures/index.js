import { test as base } from '@playwright/test';
import { HomePage } from '../pages/HomePage';
import { RegistrationForm } from '../pages/RegistrationForm';
import { GaragePage } from '../pages/GaragePage';

// Extend the base test so specs receive ready-to-use page objects as fixtures.
export const test = base.extend({
  homePage: async ({ page }, use) => {
    await use(new HomePage(page));
  },
  registrationForm: async ({ page }, use) => {
    await use(new RegistrationForm(page));
  },
  garagePage: async ({ page }, use) => {
    await use(new GaragePage(page));
  },
});

export { expect } from '@playwright/test';
