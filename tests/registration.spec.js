import { test, expect } from '../fixtures/index.js';
import { buildValidUser } from '../pages/RegistrationForm';

// Bootstrap's invalid border color used across the form.
const INVALID_BORDER = 'rgb(220, 53, 69)';

test.describe('qauto — registration form (Page Objects)', () => {
  test.beforeEach(async ({ homePage, registrationForm }) => {
    await homePage.goto('/');
    await homePage.openRegistrationForm();
    await registrationForm.expectVisible();
  });

  test('positive: creates a new user with valid data', async ({
    registrationForm,
    garagePage,
  }) => {
    await registrationForm.fill(buildValidUser());

    await expect(registrationForm.registerButton).toBeEnabled();
    await registrationForm.submit();

    await garagePage.expectLoaded();
  });

  test.describe('negative: required (empty) fields', () => {
    const requiredCases = [
      { key: 'name', message: 'Name required' },
      { key: 'lastName', message: 'Last name required' },
      { key: 'email', message: 'Email required' },
      { key: 'password', message: 'Password required' },
      { key: 'repeatPassword', message: 'Re-enter password required' },
    ];

    for (const { key, message } of requiredCases) {
      test(`"${key}" empty -> "${message}"`, async ({ registrationForm }) => {
        await registrationForm.touch(key);

        await expect(registrationForm.error(key)).toHaveText(message);
        await expect(registrationForm.fieldByKey[key]).toHaveClass(/is-invalid/);
        await expect(registrationForm.fieldByKey[key]).toHaveCSS('border-color', INVALID_BORDER);
        await expect(registrationForm.registerButton).toBeDisabled();
      });
    }
  });

  test.describe('negative: invalid values', () => {
    test('name shorter than 2 chars -> length error', async ({ registrationForm }) => {
      await registrationForm.fill({ name: 'a' });
      await registrationForm.blur();

      await expect(registrationForm.error('name')).toHaveText(
        'Name has to be from 2 to 20 characters long',
      );
      await expect(registrationForm.registerButton).toBeDisabled();
    });

    test('name longer than 20 chars -> length error', async ({ registrationForm }) => {
      await registrationForm.fill({ name: 'a'.repeat(21) });
      await registrationForm.blur();

      await expect(registrationForm.error('name')).toHaveText(
        'Name has to be from 2 to 20 characters long',
      );
      await expect(registrationForm.registerButton).toBeDisabled();
    });

    test('name with digits -> "Name is invalid"', async ({ registrationForm }) => {
      await registrationForm.fill({ name: '123' });
      await registrationForm.blur();

      await expect(registrationForm.error('name')).toHaveText('Name is invalid');
      await expect(registrationForm.registerButton).toBeDisabled();
    });

    test('name with surrounding spaces -> "Name is invalid" (app does not trim)', async ({
      registrationForm,
    }) => {
      await registrationForm.fill({ name: '  John  ' });
      await registrationForm.blur();

      await expect(registrationForm.error('name')).toHaveText('Name is invalid');
      await expect(registrationForm.registerButton).toBeDisabled();
    });

    test('email in a wrong format -> "Email is incorrect"', async ({ registrationForm }) => {
      await registrationForm.fill({ email: 'bad-email' });
      await registrationForm.blur();

      await expect(registrationForm.error('email')).toHaveText('Email is incorrect');
      await expect(registrationForm.email).toHaveCSS('border-color', INVALID_BORDER);
      await expect(registrationForm.registerButton).toBeDisabled();
    });

    test('password not matching the policy -> policy error', async ({ registrationForm }) => {
      await registrationForm.fill({ password: 'short' });
      await registrationForm.blur();

      await expect(registrationForm.error('password')).toHaveText(
        'Password has to be from 8 to 15 characters long and contain at least one integer, one capital, and one small letter',
      );
      await expect(registrationForm.registerButton).toBeDisabled();
    });

    test('re-enter password differs -> "Passwords do not match"', async ({ registrationForm }) => {
      await registrationForm.fill({ password: 'Password1', repeatPassword: 'Different1' });
      await registrationForm.blur();

      await expect(registrationForm.error('repeatPassword')).toHaveText('Passwords do not match');
      await expect(registrationForm.registerButton).toBeDisabled();
    });

    test('last name shorter than 2 chars -> length error', async ({ registrationForm }) => {
      await registrationForm.fill({ lastName: 'b' });
      await registrationForm.blur();

      await expect(registrationForm.error('lastName')).toHaveText(
        'Last name has to be from 2 to 20 characters long',
      );
      await expect(registrationForm.registerButton).toBeDisabled();
    });

    test('last name longer than 20 chars -> length error', async ({ registrationForm }) => {
      await registrationForm.fill({ lastName: 'b'.repeat(21) });
      await registrationForm.blur();

      await expect(registrationForm.error('lastName')).toHaveText(
        'Last name has to be from 2 to 20 characters long',
      );
      await expect(registrationForm.registerButton).toBeDisabled();
    });

    test('last name with digits -> "Last name is invalid"', async ({ registrationForm }) => {
      await registrationForm.fill({ lastName: '123' });
      await registrationForm.blur();

      await expect(registrationForm.error('lastName')).toHaveText('Last name is invalid');
      await expect(registrationForm.registerButton).toBeDisabled();
    });
  });

  test.describe('negative: password policy violations', () => {
    const PASSWORD_POLICY_ERROR =
      'Password has to be from 8 to 15 characters long and contain at least one integer, one capital, and one small letter';

    const passwordCases = [
      { title: 'shorter than 8 chars', value: 'Short1' },
      { title: 'longer than 15 chars', value: 'Password123456789' },
      { title: 'no capital letter', value: 'password1' },
      { title: 'no small letter', value: 'PASSWORD1' },
      { title: 'no integer', value: 'Passwordd' },
    ];

    for (const { title, value } of passwordCases) {
      test(`password ${title} -> policy error`, async ({ registrationForm }) => {
        await registrationForm.fill({ password: value });
        await registrationForm.blur();

        await expect(registrationForm.error('password')).toHaveText(PASSWORD_POLICY_ERROR);
        await expect(registrationForm.registerButton).toBeDisabled();
      });
    }
  });

  test.describe('negative: invalid email formats', () => {
    const invalidEmails = ['test', 'test@', 'test@domain', '@domain.com'];

    for (const value of invalidEmails) {
      test(`email "${value}" -> "Email is incorrect"`, async ({ registrationForm }) => {
        await registrationForm.fill({ email: value });
        await registrationForm.blur();

        await expect(registrationForm.error('email')).toHaveText('Email is incorrect');
        await expect(registrationForm.registerButton).toBeDisabled();
      });
    }
  });
});
