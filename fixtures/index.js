import { test as base } from '@playwright/test';
import { HomePage } from '../pages/HomePage';
import { RegistrationForm } from '../pages/RegistrationForm';
import { SignInForm } from '../pages/SignInForm';
import { GaragePage } from '../pages/GaragePage';
import { STORAGE_STATE, authContextOptions } from './auth';

export const test = base.extend({
  homePage: async ({ page }, use) => {
    await use(new HomePage(page));
  },
  registrationForm: async ({ page }, use) => {
    await use(new RegistrationForm(page));
  },
  signInForm: async ({ page }, use) => {
    await use(new SignInForm(page));
  },
  garagePage: async ({ page }, use) => {
    await use(new GaragePage(page));
  },

  // Garage page for an already-logged-in user: a dedicated context is built
  // from the saved storage state, so the test skips the UI login entirely.
  userGaragePage: async ({ browser }, use) => {
    const context = await browser.newContext({
      ...authContextOptions(),
      storageState: STORAGE_STATE,
    });
    const page = await context.newPage();
    const garagePage = new GaragePage(page);
    await garagePage.open();

    await use(garagePage);

    await context.close();
  },
});

export { expect } from '@playwright/test';
