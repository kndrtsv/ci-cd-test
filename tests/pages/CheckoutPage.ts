import { Locator, Page } from "@playwright/test";

export interface ShippingAddress {
  firstName: string;
  lastName: string;
  email: string;
  address: string;
  city: string;
  pinCode: string;
}

export class CheckoutPage {
  readonly page: Page;
  readonly heading: Locator;
  readonly firstNameInput: Locator;
  readonly lastNameInput: Locator;
  readonly emailInput: Locator;
  readonly addressInput: Locator;
  readonly cityInput: Locator;
  readonly pinCodeInput: Locator;
  readonly placeOrderButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.heading = page.getByRole("heading", { name: "Checkout" });
    this.firstNameInput = page.locator('input[name="firstName"]');
    this.lastNameInput = page.locator('input[name="lastName"]');
    this.emailInput = page.locator('input[name="email"]');
    this.addressInput = page.locator('input[name="address"]');
    this.cityInput = page.locator('input[name="city"]');
    this.pinCodeInput = page.locator('input[name="pinCode"]');
    this.placeOrderButton = page.getByRole("button", { name: "Place Order" });
  }

  async fillShippingAddress(address: ShippingAddress): Promise<void> {
    await this.firstNameInput.fill(address.firstName);
    await this.lastNameInput.fill(address.lastName);
    await this.emailInput.fill(address.email);
    await this.addressInput.fill(address.address);
    await this.cityInput.fill(address.city);
    await this.pinCodeInput.fill(address.pinCode);
  }

  async placeOrder(): Promise<void> {
    await this.placeOrderButton.click();
  }
}
