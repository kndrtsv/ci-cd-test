import { Locator, Page } from "@playwright/test";

export class Navbar {
  readonly page: Page;
  readonly root: Locator;
  readonly homeLink: Locator;
  readonly productsLink: Locator;
  readonly cartLink: Locator;
  readonly loginLink: Locator;
  readonly logoutButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.root = page.getByRole("navigation");
    this.homeLink = this.root.getByRole("link", { name: "Home" });
    this.productsLink = this.root.getByRole("link", { name: "Products" });
    this.cartLink = this.root.getByRole("link", { name: "Cart" });
    this.loginLink = this.root.getByRole("link", { name: "Login" });
    this.logoutButton = this.root.getByRole("button", { name: "Logout" });
  }

  async goToCart(): Promise<void> {
    await this.cartLink.click();
    await this.page.waitForURL(/\/cart$/);
  }

  async logout(): Promise<void> {
    await this.logoutButton.click();
    await this.page.waitForURL(/\/login$/);
  }
}
