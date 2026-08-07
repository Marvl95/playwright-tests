import { test as base, expect } from '@playwright/test';
import { HomePage } from '../pages/HomePage';
import { RegistrationForm, buildValidUser } from '../pages/RegistrationForm';
import { SignInForm } from '../pages/SignInForm';
import { GaragePage } from '../pages/GaragePage';
import { ProfilePage } from '../pages/ProfilePage';
import { AuthApi } from '../api/AuthApi';
import { CarsApi } from '../api/CarsApi';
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

  // Already-authenticated page: a dedicated context is built from the storage
  // state saved by the `setup` project, so tests skip the UI login entirely.
  userPage: async ({ browser }, use) => {
    const context = await browser.newContext({
      ...authContextOptions(),
      storageState: STORAGE_STATE,
    });
    const page = await context.newPage();

    await use(page);

    await context.close();
  },

  userGaragePage: async ({ userPage }, use) => {
    const garagePage = new GaragePage(userPage);
    await garagePage.open();
    await use(garagePage);
  },

  // Deliberately not opened: tests register network mocks before navigating.
  userProfilePage: async ({ userPage }, use) => {
    await use(new ProfilePage(userPage));
  },

  // The built-in `request` context inherits baseURL and httpCredentials from
  // the config, and each test gets a brand-new user so cars never clash.
  carsApi: async ({ request }, use) => {
    const signup = await new AuthApi(request).signup(buildValidUser());
    expect(signup.status()).toBe(201);

    await use(new CarsApi(request));
  },
});

export { expect };
