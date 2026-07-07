// Base class shared by all page objects: holds the page and common navigation.
export class BasePage {
  constructor(page) {
    this.page = page;
  }

  async goto(path = '/') {
    await this.page.goto(path);
  }
}
