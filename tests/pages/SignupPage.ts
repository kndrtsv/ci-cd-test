import { Locator, Page } from "@playwright/test";

export interface SignupForm {
  fullName: string;
  email: string;
  password: string;
}

export class SignupPage {
  readonly page: Page;
  readonly heading: Locator;
  readonly nameInput: Locator;
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly submitButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.heading = page.getByRole("heading", { name: "Sign Up" });
    this.nameInput = page.getByPlaceholder("Name");
    this.emailInput = page.getByPlaceholder("Email");
    this.passwordInput = page.getByPlaceholder("Password");
    this.submitButton = page.getByRole("button", { name: "Sign Up" });
  }

  async goto(): Promise<void> {
    await this.page.goto("/signup");
  }

  async signUp(form: SignupForm): Promise<void> {
    await this.nameInput.fill(form.fullName);
    await this.emailInput.fill(form.email);
    await this.passwordInput.fill(form.password);
    await this.submitButton.click();
  }
}
