import { expect, test } from "../fixtures/test";

test("user can log in", async ({ loginPage, productsPage, navbar, testUser, page }) => {
  await loginPage.goto();
  await expect(loginPage.heading).toBeVisible();

  await loginPage.login(testUser.email, testUser.password);

  await expect(page.getByText("Login successful")).toBeVisible();
  await expect(productsPage.heading).toBeVisible();
  await expect(page).toHaveURL(/\/$/);
  await expect(navbar.logoutButton).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem("token"))).toBeTruthy();
});
