import { Locator, Page } from "@playwright/test";

export class CartPage {
  readonly page: Page;
  readonly heading: Locator;
  readonly checkoutButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.heading = page.getByRole("heading", { name: "Your Cart" });
    this.checkoutButton = page.getByRole("button", { name: "Proceed to Checkout" });
  }

  async goto(): Promise<void> {
    await this.page.goto("/cart");
  }

  async proceedToCheckout(): Promise<void> {
    await this.checkoutButton.click();
    await this.page.waitForURL(/\/checkout$/);
  }
}
