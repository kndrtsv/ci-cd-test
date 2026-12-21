import { expect, test } from "../fixtures/test";
import { getProducts } from "../utils/api";

test("user can add a product to the cart", async ({
  loginPage,
  navbar,
  productsPage,
  cartPage,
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
  await expect(
    page.getByRole("heading", { name: target.title, exact: true })
  ).toBeVisible();
  await expect(cartPage.checkoutButton).toBeVisible();
});
