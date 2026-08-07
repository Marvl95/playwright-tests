import { test, expect } from '../fixtures/index.js';
import { buildProfile } from '../pages/ProfilePage';

const mockedNames = [
  { title: 'a latin name', name: 'Mocked', lastName: 'User' },
  { title: 'a cyrillic name', name: 'Влад', lastName: 'Марченко' },
  { title: 'a name with a hyphen and an apostrophe', name: 'Anna-Maria', lastName: "O'Connor" },
];

test.describe('qauto — profile page with a mocked profile response', () => {
  for (const { title, name, lastName } of mockedNames) {
    test(`renders ${title} from the mocked response`, async ({ userProfilePage }) => {
      await userProfilePage.mockProfile(buildProfile({ name, lastName }));
      await userProfilePage.open();

      await userProfilePage.expectLoaded();
      await expect(userProfilePage.fullName).toHaveText(`${name} ${lastName}`);
    });
  }

  test('renders the photo file name from the mocked response', async ({ userProfilePage }) => {
    const photoFilename = 'mocked-avatar.png';
    await userProfilePage.mockProfile(buildProfile({ photoFilename }));
    await userProfilePage.open();

    await expect(userProfilePage.photo).toHaveAttribute('src', new RegExp(`${photoFilename}$`));
  });

  test('keeps rendering the page shell while the response is mocked', async ({
    userProfilePage,
  }) => {
    await userProfilePage.mockProfile(buildProfile());
    await userProfilePage.open();

    await expect(userProfilePage.heading).toHaveText('Profile');
    await expect(userProfilePage.editProfileButton).toBeVisible();
  });

  // Guards the mocked tests above from passing against accidentally real data.
  test('renders the real user data when the response is not mocked', async ({
    userProfilePage,
  }) => {
    const profileResponse = userProfilePage.waitForProfileResponse();
    await userProfilePage.open();

    const { status, data } = await (await profileResponse).json();

    expect(status).toBe('ok');
    await expect(userProfilePage.fullName).toHaveText(`${data.name} ${data.lastName}`);
    await expect(userProfilePage.fullName).not.toHaveText('Mocked User');
  });
});
