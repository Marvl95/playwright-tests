import { test, expect } from '../fixtures/index.js';

test.describe('qauto — garage (authenticated via storage state)', () => {
  test('opens the garage as an already logged-in user', async ({ userGaragePage }) => {
    await userGaragePage.expectLoaded();
    await expect(userGaragePage.addCarButton).toBeVisible();
  });

  test('a freshly created user starts with an empty garage', async ({ userGaragePage }) => {
    await userGaragePage.expectLoaded();
    await expect(userGaragePage.heading).toHaveText('Garage');
    await expect(userGaragePage.emptyGarage).toBeVisible();
  });

  // Proves the saved session is valid across the whole panel, not just /garage.
  test('stays authenticated when navigating to another panel section', async ({ userGaragePage }) => {
    await userGaragePage.expectLoaded();
    await userGaragePage.openProfile();

    await expect(userGaragePage.page).toHaveURL(/\/panel\/profile/);
    await expect(userGaragePage.page.getByRole('heading', { level: 1 })).toHaveText('Profile');
  });
});
