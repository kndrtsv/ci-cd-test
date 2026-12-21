import { test as base } from "@playwright/test";
import { Navbar } from "../components/Navbar";
import { CartPage } from "../pages/CartPage";
import { CheckoutPage } from "../pages/CheckoutPage";
import { LoginPage } from "../pages/LoginPage";
import { PlacedOrderPage } from "../pages/PlacedOrderPage";
import { ProductsPage } from "../pages/ProductsPage";
import { SignupPage } from "../pages/SignupPage";
import { createTestUser, registerUser, TestUser } from "../utils/api";

type Fixtures = {
  navbar: Navbar;
  signupPage: SignupPage;
  loginPage: LoginPage;
  productsPage: ProductsPage;
  cartPage: CartPage;
  checkoutPage: CheckoutPage;
  placedOrderPage: PlacedOrderPage;
  testUser: TestUser;
};

export const test = base.extend<Fixtures>({
  navbar: async ({ page }, use) => {
    await use(new Navbar(page));
  },
  signupPage: async ({ page }, use) => {
    await use(new SignupPage(page));
  },
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  productsPage: async ({ page }, use) => {
    await use(new ProductsPage(page));
  },
  cartPage: async ({ page }, use) => {
    await use(new CartPage(page));
  },
  checkoutPage: async ({ page }, use) => {
    await use(new CheckoutPage(page));
  },
  placedOrderPage: async ({ page }, use) => {
    await use(new PlacedOrderPage(page));
  },
  testUser: async ({ request }, use) => {
    const user = createTestUser();
    await registerUser(request, user);
    await use(user);
  },
});

export { expect } from "@playwright/test";
