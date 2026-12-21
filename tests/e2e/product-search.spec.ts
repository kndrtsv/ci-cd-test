import { expect, test } from "../fixtures/test";
import { getProducts } from "../utils/api";

test("user can find a product using search", async ({ productsPage, request, page }) => {
  const products = await getProducts(request);
  const target = products[0];

  await productsPage.goto();
  await expect(productsPage.productCards).toHaveCount(products.length);

  await productsPage.search(target.title);

  await expect(productsPage.productCards).toHaveCount(1);
  await expect(
    page.getByRole("heading", { name: target.title, exact: true })
  ).toBeVisible();
});
