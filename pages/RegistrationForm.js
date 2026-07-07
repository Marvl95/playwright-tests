import { expect } from '@playwright/test';
import { BasePage } from './BasePage';

// A valid, unique user. Per HW requirement the email starts with the "aqa"
// prefix so autotest-created users can be told apart from real ones.
export const buildValidUser = () => ({
  name: 'Aqa',
  lastName: 'Tester',
  email: `aqa-${Date.now()}@test.com`,
  password: 'Password1',
  repeatPassword: 'Password1',
});

// The qauto "Registration" modal (opening it is the HomePage's responsibility).
export class RegistrationForm extends BasePage {
  constructor(page) {
    super(page);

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

    this.invalidFeedback = '.invalid-feedback p';

    this.fieldByKey = {
      name: this.name,
      lastName: this.lastName,
      email: this.email,
      password: this.password,
      repeatPassword: this.repeatPassword,
    };
  }

  async expectVisible() {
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

  error(key) {
    return this.fieldByKey[key].locator('xpath=..').locator(this.invalidFeedback);
  }

  async submit() {
    await this.registerButton.click();
  }

  async register(user) {
    await this.fill(user);
    await this.submit();
  }
}
