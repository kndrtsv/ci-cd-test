import { Locator, Page } from "@playwright/test";

export class ProductsPage {
  readonly page: Page;
  readonly heading: Locator;
  readonly searchInput: Locator;
  readonly productCards: Locator;
  readonly productTitles: Locator;

  constructor(page: Page) {
    this.page = page;
    this.heading = page.getByRole("heading", { name: "Products" });
    this.searchInput = page.getByRole("searchbox", { name: "Search products" });
    this.productCards = page.getByTestId("product-card");
    this.productTitles = page.getByRole("heading", { level: 2 });
  }

  async goto(): Promise<void> {
    await this.page.goto("/");
  }

  async search(query: string): Promise<void> {
    await this.searchInput.fill(query);
  }

  async addProductToCart(title: string): Promise<void> {
    const card = this.productCards.filter({
      has: this.page.getByRole("heading", { name: title, exact: true }),
    });
    await card.getByRole("button", { name: "Add Cart" }).click();
  }
}
