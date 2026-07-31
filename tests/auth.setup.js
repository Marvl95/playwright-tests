import { test as setup } from '@playwright/test';
import { HomePage } from '../pages/HomePage';
import { RegistrationForm, buildValidUser } from '../pages/RegistrationForm';
import { SignInForm } from '../pages/SignInForm';
import { GaragePage } from '../pages/GaragePage';
import { STORAGE_STATE, authContextOptions } from '../fixtures/auth';

// Runs once before the browser projects (declared as their `dependencies`).
// It provisions a user and persists an authenticated session to STORAGE_STATE.
setup('authenticate and save storage state', async ({ page, browser }) => {
  const user = buildValidUser();

  // Registration signs the user in automatically, which guarantees the account
  // we log in with below actually exists.
  const homePage = new HomePage(page);
  const registrationForm = new RegistrationForm(page);
  await homePage.goto('/');
  await homePage.openRegistrationForm();
  await registrationForm.expectVisible();
  await registrationForm.register(user);
  await new GaragePage(page).expectLoaded();

  // Log in from a clean (logged-out) context via the Sign in form so the saved
  // state reflects a real login rather than the post-registration session.
  const context = await browser.newContext(authContextOptions());
  const authPage = await context.newPage();
  const authHomePage = new HomePage(authPage);
  const signInForm = new SignInForm(authPage);

  await authHomePage.goto('/');
  await authHomePage.openLoginForm();
  await signInForm.expectVisible();
  await signInForm.login(user);
  await new GaragePage(authPage).expectLoaded();

  await context.storageState({ path: STORAGE_STATE });
  await context.close();
});
