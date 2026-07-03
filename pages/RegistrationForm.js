import { expect } from '@playwright/test';

// A valid, unique user. Per HW requirement the email starts with the "aqa"
// prefix so autotest-created users can be told apart from real ones.
export const buildValidUser = () => ({
  name: 'Aqa',
  lastName: 'Tester',
  email: `aqa-${Date.now()}@test.com`,
  password: 'Password1',
  repeatPassword: 'Password1',
});

// Page object for the qauto "Registration" modal.
export class RegistrationForm {
  constructor(page) {
    this.page = page;

    this.signUpButton = page.getByRole('button', { name: 'Sign up' });
    this.modal = page.locator('app-signup-modal');
    this.title = this.modal.locator('.modal-title');

    // NB: the form's <label for=...> attributes are buggy (all point to
    // "signupEmail"), so getByLabel is unreliable here — we locate by id.
    this.name = page.locator('#signupName');
    this.lastName = page.locator('#signupLastName');
    this.email = page.locator('#signupEmail');
    this.password = page.locator('#signupPassword');
    this.repeatPassword = page.locator('#signupRepeatPassword');
    this.registerButton = this.modal.getByRole('button', { name: 'Register' });

    this.fieldByKey = {
      name: this.name,
      lastName: this.lastName,
      email: this.email,
      password: this.password,
      repeatPassword: this.repeatPassword,
    };
  }

  async open() {
    await this.page.goto('/');
    await this.signUpButton.click();
    await expect(this.title).toHaveText('Registration');
  }

  async fill(data = {}) {
    for (const [key, value] of Object.entries(data)) {
      if (value !== undefined) await this.fieldByKey[key].fill(value);
    }
  }

  // Focus a field and blur it (by clicking the modal title) to trigger validation.
  async blur() {
    await this.title.click();
  }

  async touch(key) {
    await this.fieldByKey[key].click();
    await this.blur();
  }

  // Validation message shown under a field (.invalid-feedback p in its form-group).
  error(key) {
    return this.fieldByKey[key].locator('xpath=..').locator('.invalid-feedback p');
  }

  async submit() {
    await this.registerButton.click();
  }
}
