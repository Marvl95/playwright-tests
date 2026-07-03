import { test, expect } from '@playwright/test';
import { RegistrationForm, buildValidUser } from '../pages/RegistrationForm';

// Bootstrap's invalid border color used across the form.
const INVALID_BORDER = 'rgb(220, 53, 69)';

test.describe('qauto — registration form: locators, actions, asserts', () => {
  /** @type {RegistrationForm} */
  let form;

  test.beforeEach(async ({ page }) => {
    form = new RegistrationForm(page);
    await form.open();
  });

  test('positive: creates a new user with valid data', async ({ page }) => {
    await form.fill(buildValidUser());

    await expect(form.registerButton).toBeEnabled();
    await form.submit();

    // Successful registration logs the user in and opens the garage.
    await expect(page).toHaveURL(/\/panel\/garage/);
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
      test(`"${key}" empty -> "${message}"`, async () => {
        await form.touch(key);

        await expect(form.error(key)).toHaveText(message);
        await expect(form.fieldByKey[key]).toHaveClass(/is-invalid/);
        await expect(form.fieldByKey[key]).toHaveCSS('border-color', INVALID_BORDER);
        await expect(form.registerButton).toBeDisabled();
      });
    }
  });

  test.describe('negative: invalid values', () => {
    test('name shorter than 2 chars -> length error', async () => {
      await form.fill({ name: 'a' });
      await form.blur();

      await expect(form.error('name')).toHaveText(
        'Name has to be from 2 to 20 characters long',
      );
      await expect(form.registerButton).toBeDisabled();
    });

    test('name longer than 20 chars -> length error', async () => {
      await form.fill({ name: 'a'.repeat(21) });
      await form.blur();

      await expect(form.error('name')).toHaveText(
        'Name has to be from 2 to 20 characters long',
      );
      await expect(form.registerButton).toBeDisabled();
    });

    test('name with digits -> "Name is invalid"', async () => {
      await form.fill({ name: '123' });
      await form.blur();

      await expect(form.error('name')).toHaveText('Name is invalid');
      await expect(form.registerButton).toBeDisabled();
    });

    test('name with surrounding spaces -> "Name is invalid" (app does not trim)', async () => {
      await form.fill({ name: '  John  ' });
      await form.blur();

      await expect(form.error('name')).toHaveText('Name is invalid');
      await expect(form.registerButton).toBeDisabled();
    });

    test('email in a wrong format -> "Email is incorrect"', async () => {
      await form.fill({ email: 'bad-email' });
      await form.blur();

      await expect(form.error('email')).toHaveText('Email is incorrect');
      await expect(form.email).toHaveCSS('border-color', INVALID_BORDER);
      await expect(form.registerButton).toBeDisabled();
    });

    test('password not matching the policy -> policy error', async () => {
      await form.fill({ password: 'short' });
      await form.blur();

      await expect(form.error('password')).toHaveText(
        'Password has to be from 8 to 15 characters long and contain at least one integer, one capital, and one small letter',
      );
      await expect(form.registerButton).toBeDisabled();
    });

    test('re-enter password differs -> "Passwords do not match"', async () => {
      await form.fill({ password: 'Password1', repeatPassword: 'Different1' });
      await form.blur();

      await expect(form.error('repeatPassword')).toHaveText('Passwords do not match');
      await expect(form.registerButton).toBeDisabled();
    });

    test('last name shorter than 2 chars -> length error', async () => {
      await form.fill({ lastName: 'b' });
      await form.blur();

      await expect(form.error('lastName')).toHaveText(
        'Last name has to be from 2 to 20 characters long',
      );
      await expect(form.registerButton).toBeDisabled();
    });

    test('last name longer than 20 chars -> length error', async () => {
      await form.fill({ lastName: 'b'.repeat(21) });
      await form.blur();

      await expect(form.error('lastName')).toHaveText(
        'Last name has to be from 2 to 20 characters long',
      );
      await expect(form.registerButton).toBeDisabled();
    });

    test('last name with digits -> "Last name is invalid"', async () => {
      await form.fill({ lastName: '123' });
      await form.blur();

      await expect(form.error('lastName')).toHaveText('Last name is invalid');
      await expect(form.registerButton).toBeDisabled();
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
      test(`password ${title} -> policy error`, async () => {
        await form.fill({ password: value });
        await form.blur();

        await expect(form.error('password')).toHaveText(PASSWORD_POLICY_ERROR);
        await expect(form.registerButton).toBeDisabled();
      });
    }
  });

  test.describe('negative: invalid email formats', () => {
    const invalidEmails = ['test', 'test@', 'test@domain', '@domain.com'];

    for (const value of invalidEmails) {
      test(`email "${value}" -> "Email is incorrect"`, async () => {
        await form.fill({ email: value });
        await form.blur();

        await expect(form.error('email')).toHaveText('Email is incorrect');
        await expect(form.registerButton).toBeDisabled();
      });
    }
  });
});
