import { expect, test } from "../fixtures/test";
import { getProducts } from "../utils/api";

test("user can place an order", async ({
  loginPage,
  navbar,
  productsPage,
  cartPage,
  checkoutPage,
  placedOrderPage,
  testUser,
  request,
  page,
}) => {
  const products = await getProducts(request);
  const target = products[0];

  await loginPage.goto();
  await loginPage.login(testUser.email, testUser.password);
  await expect(productsPage.heading).toBeVisible();

  await productsPage.addProductToCart(target.title);
  await expect(page.getByText(/Added to cart/i)).toBeVisible();

  await navbar.goToCart();
  await expect(cartPage.heading).toBeVisible();
  await cartPage.proceedToCheckout();

  await expect(checkoutPage.heading).toBeVisible();
  await checkoutPage.fillShippingAddress({
    firstName: "Playwright",
    lastName: "User",
    email: testUser.email,
    address: "10 Test Street",
    city: "Test City",
    pinCode: "12345",
  });
  await checkoutPage.placeOrder();

  await expect(placedOrderPage.heading).toBeVisible();
  await expect(page).toHaveURL(/\/placed$/);
  await expect(page.getByText(target.title)).toBeVisible();
});
